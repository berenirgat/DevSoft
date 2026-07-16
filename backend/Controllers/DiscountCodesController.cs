using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Authorization;
using backend.Data;
using backend.Models;
using System.Threading.Tasks;
using backend.Services;
using System;
using System.Linq;

namespace backend.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class DiscountCodesController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        private readonly IEmailService _emailService;

        public DiscountCodesController(ApplicationDbContext context, IEmailService emailService)
        {
            _context = context;
            _emailService = emailService;
        }

        [Authorize(Roles = "Admin")]
        [HttpGet]
        public async Task<IActionResult> GetDiscountCodes()
        {
            var codes = await _context.DiscountCodes.ToListAsync();
            return Ok(codes);
        }

        [Authorize(Roles = "Admin")]
        [HttpPost]
        public async Task<IActionResult> CreateDiscountCode([FromBody] DiscountCode code)
        {
            _context.DiscountCodes.Add(code);
            await _context.SaveChangesAsync();

            // Trigger wishlist discount notifications if the code is active
            if (code.IsActive)
            {
                _ = Task.Run(async () =>
                {
                    try
                    {
                        var query = _context.WishlistItems
                            .Include(w => w.User)
                            .Include(w => w.Product)
                            .AsQueryable();

                        if (code.ApplicableProductId.HasValue)
                        {
                            query = query.Where(w => w.ProductId == code.ApplicableProductId.Value);
                        }
                        else if (code.ApplicableProductIds != null && code.ApplicableProductIds.Count > 0)
                        {
                            query = query.Where(w => code.ApplicableProductIds.Contains(w.ProductId));
                        }
                        else if (!string.IsNullOrEmpty(code.ApplicableCategory))
                        {
                            query = query.Where(w => w.Product!.Category == code.ApplicableCategory);
                        }

                        var affectedItems = await query.ToListAsync();

                        foreach (var item in affectedItems)
                        {
                            if (item.User == null || item.Product == null || string.IsNullOrEmpty(item.User.Email))
                                continue;

                            decimal originalPrice = item.Product.Price;
                            decimal newPrice = originalPrice;

                            if (code.DiscountType == "Percentage")
                            {
                                newPrice = originalPrice - (originalPrice * code.DiscountValue / 100);
                            }
                            else if (code.DiscountType == "Fixed")
                            {
                                newPrice = Math.Max(0, originalPrice - code.DiscountValue);
                            }

                            await _emailService.SendWishlistDiscountEmailAsync(
                                item.User.Email,
                                item.User.Name,
                                item.Product.Title,
                                code.Code,
                                originalPrice,
                                newPrice
                            );
                        }
                    }
                    catch (Exception ex)
                    {
                        Console.WriteLine($"Error sending wishlist discount emails: {ex.Message}");
                    }
                });
            }

            return CreatedAtAction(nameof(GetDiscountCodes), new { id = code.Id }, code);
        }

        [Authorize(Roles = "Admin")]
        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateDiscountCode(int id, [FromBody] DiscountCode code)
        {
            if (id != code.Id) return BadRequest();

            _context.Entry(code).State = EntityState.Modified;
            await _context.SaveChangesAsync();

            return NoContent();
        }

        [Authorize(Roles = "Admin")]
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteDiscountCode(int id)
        {
            var code = await _context.DiscountCodes.FindAsync(id);
            if (code == null) return NotFound();

            _context.DiscountCodes.Remove(code);
            await _context.SaveChangesAsync();

            return NoContent();
        }

        [HttpGet("available/{productId}")]
        public async Task<IActionResult> GetAvailableCodeForProduct(int productId)
        {
            var product = await _context.Products.FindAsync(productId);
            if (product == null) return NotFound();

            var availableCodes = await _context.DiscountCodes
                .Where(d => d.IsActive && (d.MaxUses == 0 || d.CurrentUses < d.MaxUses))
                .Where(d => (d.ApplicableProductId == productId) || 
                            (d.ApplicableProductIds != null && d.ApplicableProductIds.Contains(productId)) ||
                            (d.ApplicableCategory != null && d.ApplicableCategory == product.Category) || 
                            (d.ApplicableProductId == null && (d.ApplicableProductIds == null || d.ApplicableProductIds.Count == 0) && d.ApplicableCategory == null))
                .OrderByDescending(d => d.Id)
                .Select(d => new {
                    code = d.Code,
                    discountType = d.DiscountType,
                    discountValue = d.DiscountValue
                })
                .ToListAsync();

            return Ok(availableCodes);
        }
    }
}
