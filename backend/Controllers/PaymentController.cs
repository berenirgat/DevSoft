using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Authorization;
using backend.Data;
using backend.Models;
using backend.DTOs;
using System;
using System.Security.Claims;
using System.Threading.Tasks;
using System.Linq;
using System.Collections.Generic;

namespace backend.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class PaymentController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public PaymentController(ApplicationDbContext context)
        {
            _context = context;
        }

        private int GetCurrentUserId()
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
            if (userIdClaim == null) throw new System.UnauthorizedAccessException();
            return int.Parse(userIdClaim.Value);
        }

        // POST: api/payment/checkout (Authorized)
        [Authorize]
        [HttpPost("checkout")]
        public async Task<IActionResult> Checkout([FromBody] CheckoutRequestDto dto)
        {
            try
            {
                var userId = GetCurrentUserId();

                if (string.IsNullOrWhiteSpace(dto.BillingAddress))
                {
                    return BadRequest(new { message = "Fatura adresi zorunludur." });
                }

                // Save to profile if requested
                if (dto.SaveAddressToProfile)
                {
                    var user = await _context.Users.FindAsync(userId);
                    if (user != null)
                    {
                        user.BillingAddress = dto.BillingAddress;
                        // Not saving context here, will save with order
                    }
                }

                // Get user's cart items
                var cartItems = await _context.CartItems
                    .Where(c => c.UserId == userId)
                    .Include(c => c.Product)
                    .ToListAsync();

                if (cartItems.Count == 0)
                {
                    return BadRequest(new { message = "Sepetiniz boş." });
                }

                // Check stock and calculate total price
                decimal total = 0;
                foreach (var item in cartItems)
                {
                    if (item.Product == null)
                    {
                        return BadRequest(new { message = "Sepette geçersiz bir ürün var." });
                    }
                    if (item.Product.StockQuantity < item.Quantity)
                    {
                        return BadRequest(new { message = $"{item.Product.Title} ürünü için yetersiz stok. Mevcut: {item.Product.StockQuantity}" });
                    }
                    total += item.Product.Price * item.Quantity;
                }

                decimal discountApplied = 0;
                int? discountCodeId = null;
                DiscountCode? discountCode = null;
                decimal eligibleSubtotal = 0;

                // Handle Discount Code
                if (!string.IsNullOrWhiteSpace(dto.DiscountCode))
                {
                    discountCode = await _context.DiscountCodes
                        .FirstOrDefaultAsync(d => d.Code == dto.DiscountCode && d.IsActive);

                    if (discountCode == null)
                    {
                        return BadRequest(new { message = "Geçersiz veya süresi dolmuş indirim kodu." });
                    }

                    if (discountCode.MaxUses > 0 && discountCode.CurrentUses >= discountCode.MaxUses)
                    {
                        return BadRequest(new { message = "Bu indirim kodunun kullanım limiti dolmuştur." });
                    }

                    foreach (var item in cartItems)
                    {
                        bool isEligible = true;
                        
                        // Check Product Restrictions
                        if (discountCode.ApplicableProductId.HasValue && discountCode.ApplicableProductId != item.ProductId)
                        {
                            isEligible = false;
                        }
                        if (discountCode.ApplicableProductIds != null && discountCode.ApplicableProductIds.Count > 0 && !discountCode.ApplicableProductIds.Contains(item.ProductId))
                        {
                            isEligible = false;
                        }
                        
                        // Check Category Restrictions
                        if (isEligible && !string.IsNullOrWhiteSpace(discountCode.ApplicableCategory) && discountCode.ApplicableCategory != item.Product!.Category)
                        {
                            isEligible = false;
                        }

                        if (isEligible)
                        {
                            eligibleSubtotal += item.Product!.Price * item.Quantity;
                        }
                    }

                    if (eligibleSubtotal > 0)
                    {
                        if (discountCode.DiscountType == "Percentage")
                        {
                            discountApplied = eligibleSubtotal * (discountCode.DiscountValue / 100);
                        }
                        else // Fixed
                        {
                            discountApplied = Math.Min(eligibleSubtotal, discountCode.DiscountValue);
                        }

                        discountCodeId = discountCode.Id;
                        discountCode.CurrentUses++;
                    }
                    else
                    {
                        return BadRequest(new { message = "Bu indirim kodu sepetinizdeki ürünler için geçerli değildir." });
                    }
                }

                decimal finalTotal = Math.Max(0, total - discountApplied);

                // Generate a unique Shopier Order Number
                var shopierOrderNumber = $"SHP-{DateTime.UtcNow.ToString("yyyyMMddHHmmss")}-{new Random().Next(1000, 9999)}";

                // Create Order
                var order = new Order
                {
                    UserId = userId,
                    TotalPrice = total,
                    DiscountCodeId = discountCodeId,
                    DiscountApplied = discountApplied,
                    FinalTotal = finalTotal,
                    BillingAddress = dto.BillingAddress,
                    ShopierOrderNumber = shopierOrderNumber,
                    Status = "Pending",
                    CreatedAt = DateTime.UtcNow
                };

                _context.Orders.Add(order);
                await _context.SaveChangesAsync(); // Saves order and updates user/discount

                // Create OrderItems
                foreach (var item in cartItems)
                {
                    decimal finalItemPrice = item.Product!.Price;

                    // If a discount was applied, calculate the net price for eligible items
                    if (discountCodeId.HasValue && discountApplied > 0 && eligibleSubtotal > 0 && discountCode != null)
                    {
                        bool isEligible = true;
                        if (discountCode.ApplicableProductId.HasValue && discountCode.ApplicableProductId != item.ProductId)
                        {
                            isEligible = false;
                        }
                        if (discountCode.ApplicableProductIds != null && discountCode.ApplicableProductIds.Count > 0 && !discountCode.ApplicableProductIds.Contains(item.ProductId))
                        {
                            isEligible = false;
                        }
                        if (isEligible && !string.IsNullOrWhiteSpace(discountCode.ApplicableCategory) && discountCode.ApplicableCategory != item.Product.Category)
                        {
                            isEligible = false;
                        }

                        if (isEligible)
                        {
                            // Distribute the discount proportionally
                            decimal itemSubtotal = item.Product.Price * item.Quantity;
                            decimal itemDiscount = discountApplied * (itemSubtotal / eligibleSubtotal);
                            decimal netItemSubtotal = itemSubtotal - itemDiscount;
                            finalItemPrice = netItemSubtotal / item.Quantity;
                        }
                    }

                    var orderItem = new OrderItem
                    {
                        OrderId = order.Id,
                        ProductId = item.ProductId,
                        Quantity = item.Quantity,
                        Price = finalItemPrice
                    };
                    _context.OrderItems.Add(orderItem);
                }

                await _context.SaveChangesAsync();

                var simulationUrl = $"http://localhost:5173/payment-simulation?orderNumber={shopierOrderNumber}&amount={finalTotal.ToString("F2")}";

                return Ok(new { paymentUrl = simulationUrl, orderNumber = shopierOrderNumber, finalTotal });
            }
            catch (System.UnauthorizedAccessException)
            {
                return Unauthorized();
            }
        }

        // POST: api/payment/validate-discount
        [Authorize]
        [HttpPost("validate-discount")]
        public async Task<IActionResult> ValidateDiscount([FromBody] ValidateDiscountRequestDto dto)
        {
            try
            {
                var userId = GetCurrentUserId();
                var discountCode = await _context.DiscountCodes
                    .FirstOrDefaultAsync(d => d.Code == dto.Code && d.IsActive);

                if (discountCode == null)
                {
                    return BadRequest(new { message = "Geçersiz veya süresi dolmuş indirim kodu." });
                }

                if (discountCode.MaxUses > 0 && discountCode.CurrentUses >= discountCode.MaxUses)
                {
                    return BadRequest(new { message = "Bu indirim kodunun kullanım limiti dolmuştur." });
                }

                // Need cart items to calculate
                var cartItems = await _context.CartItems
                    .Where(c => c.UserId == userId)
                    .Include(c => c.Product)
                    .ToListAsync();

                if (cartItems.Count == 0) return BadRequest(new { message = "Sepetiniz boş." });

                decimal eligibleSubtotal = 0;
                foreach (var item in cartItems)
                {
                    bool isEligible = true;
                    if (discountCode.ApplicableProductId.HasValue && discountCode.ApplicableProductId != item.ProductId)
                        isEligible = false;
                    if (discountCode.ApplicableProductIds != null && discountCode.ApplicableProductIds.Count > 0 && !discountCode.ApplicableProductIds.Contains(item.ProductId))
                        isEligible = false;
                    if (isEligible && !string.IsNullOrWhiteSpace(discountCode.ApplicableCategory) && discountCode.ApplicableCategory != item.Product!.Category)
                        isEligible = false;

                    if (isEligible)
                    {
                        eligibleSubtotal += item.Product!.Price * item.Quantity;
                    }
                }

                if (eligibleSubtotal == 0)
                {
                    return BadRequest(new { message = "Bu indirim kodu sepetinizdeki ürünler için geçerli değildir." });
                }

                decimal discountApplied = 0;
                if (discountCode.DiscountType == "Percentage")
                {
                    discountApplied = eligibleSubtotal * (discountCode.DiscountValue / 100);
                }
                else
                {
                    discountApplied = Math.Min(eligibleSubtotal, discountCode.DiscountValue);
                }

                return Ok(new { 
                    message = "İndirim kodu başarıyla uygulandı.",
                    discountApplied = discountApplied,
                    code = discountCode.Code 
                });
            }
            catch (System.UnauthorizedAccessException)
            {
                return Unauthorized();
            }
        }

        // POST: api/payment/webhook (Anonymous - Simulated Shopier Callback)
        [HttpPost("webhook")]
        public async Task<IActionResult> Webhook([FromBody] WebhookPayload dto)
        {
            if (string.IsNullOrWhiteSpace(dto.OrderNumber))
            {
                return BadRequest(new { message = "Sipariş numarası zorunludur." });
            }

            var order = await _context.Orders
                .Include(o => o.OrderItems)
                .FirstOrDefaultAsync(o => o.ShopierOrderNumber == dto.OrderNumber);

            if (order == null)
            {
                return NotFound(new { message = "Sipariş bulunamadı." });
            }

            if (order.Status == "Paid")
            {
                return Ok(new { message = "Sipariş zaten ödendi." });
            }

            if (dto.Status.ToLower() == "success")
            {
                // Update Order Status
                order.Status = "Paid";

                // Decrement stock levels for products and generate licenses
                foreach (var item in order.OrderItems)
                {
                    var product = await _context.Products.FindAsync(item.ProductId);
                    if (product != null)
                    {
                        product.StockQuantity = Math.Max(0, product.StockQuantity - item.Quantity);

                        // Generate unique licenses for each purchased unit
                        for (int i = 0; i < item.Quantity; i++)
                        {
                            var licenseKey = await GenerateUniqueLicenseKeyAsync();
                            var startDate = order.CreatedAt.AddHours(24);
                            var durationMonths = product.LicenseDurationMonths > 0 ? product.LicenseDurationMonths : 12;
                            var endDate = startDate.AddMonths(durationMonths);

                            var license = new License
                            {
                                LicenseKey = licenseKey,
                                ProductId = item.ProductId,
                                UserId = order.UserId,
                                OrderId = order.Id,
                                IsActivated = false,
                                StartDate = startDate,
                                EndDate = endDate,
                                Status = "Active"
                            };

                            _context.Licenses.Add(license);
                        }
                    }
                }

                // Clear customer's cart
                var cartItems = await _context.CartItems.Where(c => c.UserId == order.UserId).ToListAsync();
                _context.CartItems.RemoveRange(cartItems);

                await _context.SaveChangesAsync();

                return Ok(new { message = "Ödeme onaylandı. Sipariş başarıyla işlendi, lisanslar oluşturuldu ve sepet temizlendi." });
            }
            else
            {
                order.Status = "Failed";
                await _context.SaveChangesAsync();
                return Ok(new { message = "Ödeme başarısız olarak işaretlendi." });
            }
        }

        private string GenerateRandomLicenseKey()
        {
            var chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
            var random = new Random();
            string Part() => new string(Enumerable.Repeat(chars, 4).Select(s => s[random.Next(s.Length)]).ToArray());
            return $"NVST-{Part()}-{Part()}-{Part()}";
        }

        private async Task<string> GenerateUniqueLicenseKeyAsync()
        {
            string key;
            bool exists;
            do
            {
                key = GenerateRandomLicenseKey();
                exists = await _context.Licenses.AnyAsync(l => l.LicenseKey == key);
            } while (exists);
            return key;
        }

        // GET: api/payment/orders (Authorized - Retrieve user orders)
        [Authorize]
        [HttpGet("orders")]
        public async Task<IActionResult> GetUserOrders()
        {
            try
            {
                var userId = GetCurrentUserId();
                var orders = await _context.Orders
                    .Where(o => o.UserId == userId)
                    .Include(o => o.OrderItems)
                    .ThenInclude(oi => oi.Product)
                    .OrderByDescending(o => o.Id)
                    .ToListAsync();

                var response = orders.Select(o => new OrderResponseDto
                {
                    Id = o.Id,
                    TotalPrice = o.TotalPrice,
                    DiscountApplied = o.DiscountApplied,
                    FinalTotal = o.FinalTotal,
                    ShopierOrderNumber = o.ShopierOrderNumber,
                    Status = o.Status,
                    CreatedAt = o.CreatedAt,
                    Items = o.OrderItems.Select(oi => new OrderItemResponseDto
                    {
                        Id = oi.Id,
                        ProductId = oi.ProductId,
                        ProductTitle = oi.Product?.Title ?? "Bilinmeyen Ürün",
                        Quantity = oi.Quantity,
                        Price = oi.Price
                    }).ToList()
                }).ToList();

                return Ok(response);
            }
            catch (System.UnauthorizedAccessException)
            {
                return Unauthorized();
            }
        }
    }

    public class WebhookPayload
    {
        public string OrderNumber { get; set; } = string.Empty;
        public string Status { get; set; } = string.Empty; // "success" or "failed"
    }
}
