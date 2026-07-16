using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using backend.Data;

namespace backend.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize(Roles = "Admin")]
    public class AnalyticsController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public AnalyticsController(ApplicationDbContext context)
        {
            _context = context;
        }

        [HttpGet("overall")]
        public async Task<IActionResult> GetOverallAnalytics()
        {
            var paidOrders = await _context.Orders.Where(o => o.Status == "Paid").ToListAsync();
            var totalRevenue = paidOrders.Sum(o => o.FinalTotal > 0 ? o.FinalTotal : o.TotalPrice);
            var totalOrders = paidOrders.Count;
            
            var totalItemsSold = await (from oi in _context.OrderItems
                                        join o in _context.Orders on oi.OrderId equals o.Id
                                        where o.Status == "Paid"
                                        select oi.Quantity).SumAsync();

            return Ok(new
            {
                TotalRevenue = totalRevenue,
                TotalOrders = totalOrders,
                TotalItemsSold = totalItemsSold
            });
        }

        [HttpGet("products")]
        public async Task<IActionResult> GetProductAnalytics()
        {
            var productStats = await (from oi in _context.OrderItems
                                      join o in _context.Orders on oi.OrderId equals o.Id
                                      join p in _context.Products on oi.ProductId equals p.Id
                                      where o.Status == "Paid"
                                      group oi by new { oi.ProductId, p.Title } into g
                                      select new
                                      {
                                          ProductId = g.Key.ProductId,
                                          Title = g.Key.Title,
                                          TotalSold = g.Sum(x => x.Quantity),
                                          Revenue = g.Sum(x => x.Quantity * x.Price)
                                      })
                                      .OrderByDescending(p => p.TotalSold)
                                      .ToListAsync();

            return Ok(productStats);
        }

        [HttpGet("products/{id}")]
        public async Task<IActionResult> GetProductDetails(int id)
        {
            var details = await (from oi in _context.OrderItems
                                 join o in _context.Orders on oi.OrderId equals o.Id
                                 join u in _context.Users on o.UserId equals u.Id
                                 join p in _context.Products on oi.ProductId equals p.Id
                                 where oi.ProductId == id && o.Status == "Paid"
                                 orderby o.CreatedAt descending
                                 select new
                                 {
                                     UserName = u.Name,
                                     UserEmail = u.Email,
                                     Quantity = oi.Quantity,
                                     PriceAtPurchase = oi.Price,
                                     OriginalPrice = p.Price,
                                     OrderDate = o.CreatedAt
                                 }).ToListAsync();

            if (details == null || !details.Any())
            {
                return Ok(new List<object>());
            }

            return Ok(details);
        }
    }
}
