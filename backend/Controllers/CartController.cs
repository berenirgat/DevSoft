using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Authorization;
using backend.Data;
using backend.Models;
using backend.DTOs;
using System.Security.Claims;
using System.Threading.Tasks;
using System.Linq;

namespace backend.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/[controller]")]
    public class CartController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public CartController(ApplicationDbContext context)
        {
            _context = context;
        }

        private int GetCurrentUserId()
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
            if (userIdClaim == null) throw new System.UnauthorizedAccessException();
            return int.Parse(userIdClaim.Value);
        }

        // GET: api/cart
        [HttpGet]
        public async Task<IActionResult> GetCart()
        {
            try
            {
                var userId = GetCurrentUserId();
                var cartItems = await _context.CartItems
                    .Where(c => c.UserId == userId)
                    .Include(c => c.Product)
                    .ThenInclude(p => p!.Media)
                    .ToListAsync();

                var response = cartItems.Select(c => new CartItemResponseDto
                {
                    Id = c.Id,
                    ProductId = c.ProductId,
                    ProductTitle = c.Product?.Title ?? "Bilinmeyen Ürün",
                    ProductPrice = c.Product?.Price ?? 0,
                    ProductMainImage = c.Product?.Media.FirstOrDefault(m => m.IsMain)?.FilePath 
                                       ?? c.Product?.Media.FirstOrDefault()?.FilePath 
                                       ?? "/uploads/placeholder.jpg",
                    Quantity = c.Quantity,
                    StockQuantity = c.Product?.StockQuantity ?? 0
                }).ToList();

                return Ok(response);
            }
            catch (System.UnauthorizedAccessException)
            {
                return Unauthorized();
            }
        }

        // POST: api/cart
        [HttpPost]
        public async Task<IActionResult> AddToCart([FromBody] CartAddDto dto)
        {
            try
            {
                var userId = GetCurrentUserId();

                var product = await _context.Products.FindAsync(dto.ProductId);
                if (product == null)
                {
                    return NotFound(new { message = "Ürün bulunamadı." });
                }

                if (dto.Quantity <= 0)
                {
                    return BadRequest(new { message = "Miktar en az 1 olmalıdır." });
                }

                if (product.StockQuantity < dto.Quantity)
                {
                    return BadRequest(new { message = $"Yetersiz stok. Maksimum alabileceğiniz miktar: {product.StockQuantity}" });
                }

                var existingCartItem = await _context.CartItems
                    .FirstOrDefaultAsync(c => c.UserId == userId && c.ProductId == dto.ProductId);

                if (existingCartItem != null)
                {
                    var newQuantity = existingCartItem.Quantity + dto.Quantity;
                    if (product.StockQuantity < newQuantity)
                    {
                        return BadRequest(new { message = $"Yetersiz stok. Sepetinizdekiyle birlikte maksimum alabileceğiniz miktar: {product.StockQuantity}" });
                    }
                    existingCartItem.Quantity = newQuantity;
                }
                else
                {
                    var cartItem = new CartItem
                    {
                        UserId = userId,
                        ProductId = dto.ProductId,
                        Quantity = dto.Quantity
                    };
                    _context.CartItems.Add(cartItem);
                }

                await _context.SaveChangesAsync();
                return Ok(new { message = "Ürün sepete eklendi." });
            }
            catch (System.UnauthorizedAccessException)
            {
                return Unauthorized();
            }
        }

        // PUT: api/cart/{id}
        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateCartItem(int id, [FromBody] CartUpdateDto dto)
        {
            try
            {
                var userId = GetCurrentUserId();

                var cartItem = await _context.CartItems
                    .Include(c => c.Product)
                    .FirstOrDefaultAsync(c => c.Id == id && c.UserId == userId);

                if (cartItem == null)
                {
                    return NotFound(new { message = "Sepet öğesi bulunamadı." });
                }

                if (dto.Quantity <= 0)
                {
                    return BadRequest(new { message = "Miktar en az 1 olmalıdır." });
                }

                if (cartItem.Product != null && cartItem.Product.StockQuantity < dto.Quantity)
                {
                    return BadRequest(new { message = $"Yetersiz stok. Maksimum stok: {cartItem.Product.StockQuantity}" });
                }

                cartItem.Quantity = dto.Quantity;
                await _context.SaveChangesAsync();

                return Ok(new { message = "Sepet güncellendi." });
            }
            catch (System.UnauthorizedAccessException)
            {
                return Unauthorized();
            }
        }

        // DELETE: api/cart/{id}
        [HttpDelete("{id}")]
        public async Task<IActionResult> RemoveFromCart(int id)
        {
            try
            {
                var userId = GetCurrentUserId();

                var cartItem = await _context.CartItems
                    .FirstOrDefaultAsync(c => c.Id == id && c.UserId == userId);

                if (cartItem == null)
                {
                    return NotFound(new { message = "Sepet öğesi bulunamadı." });
                }

                _context.CartItems.Remove(cartItem);
                await _context.SaveChangesAsync();

                return Ok(new { message = "Ürün sepetten çıkarıldı." });
            }
            catch (System.UnauthorizedAccessException)
            {
                return Unauthorized();
            }
        }
    }
}
