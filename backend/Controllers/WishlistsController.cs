using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Authorization;
using backend.Data;
using backend.Models;
using System.Security.Claims;
using System.Threading.Tasks;
using System.Linq;
using System.Collections.Generic;

namespace backend.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class WishlistsController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public WishlistsController(ApplicationDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<IActionResult> GetWishlist()
        {
            var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");

            var wishlistItems = await _context.WishlistItems
                .Where(w => w.UserId == userId)
                .Include(w => w.Product)
                .ThenInclude(p => p!.Media)
                .OrderByDescending(w => w.AddedAt)
                .ToListAsync();

            return Ok(wishlistItems);
        }

        [HttpPost("toggle/{productId}")]
        public async Task<IActionResult> ToggleWishlistItem(int productId)
        {
            var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");

            var productExists = await _context.Products.AnyAsync(p => p.Id == productId);
            if (!productExists)
            {
                return NotFound(new { message = "Ürün bulunamadı." });
            }

            var existingItem = await _context.WishlistItems
                .FirstOrDefaultAsync(w => w.UserId == userId && w.ProductId == productId);

            if (existingItem != null)
            {
                // Remove from wishlist
                _context.WishlistItems.Remove(existingItem);
                await _context.SaveChangesAsync();
                return Ok(new { message = "Ürün istek listesinden çıkarıldı.", isWished = false });
            }
            else
            {
                // Add to wishlist
                var newItem = new WishlistItem
                {
                    UserId = userId,
                    ProductId = productId
                };
                _context.WishlistItems.Add(newItem);
                await _context.SaveChangesAsync();
                return Ok(new { message = "Ürün istek listesine eklendi.", isWished = true });
            }
        }
    }
}
