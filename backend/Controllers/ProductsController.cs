using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using backend.Data;
using backend.Models;
using backend.DTOs;
using System;
using System.IO;
using System.Linq;
using System.Collections.Generic;
using System.Threading.Tasks;
using System.Security.Claims;

namespace backend.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ProductsController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        private readonly IWebHostEnvironment _env;

        public ProductsController(ApplicationDbContext context, IWebHostEnvironment env)
        {
            _context = context;
            _env = env;
        }

        // GET: api/products
        [HttpGet]
        public async Task<IActionResult> GetAllProducts([FromQuery] string? search = null, [FromQuery] string[]? category = null, [FromQuery] string? platform = null)
        {
            var query = _context.Products.AsQueryable();

            if (!string.IsNullOrWhiteSpace(search))
            {
                var lowerSearch = search.ToLower();
                query = query.Where(p => 
                    p.Title.ToLower().Contains(lowerSearch) || 
                    p.Description.ToLower().Contains(lowerSearch) || 
                    p.Tags.Any(t => t.ToLower().Contains(lowerSearch)) ||
                    p.SupportedPlatforms.Any(sp => sp.ToLower().Contains(lowerSearch)));
            }

            if (category != null && category.Any(c => !string.IsNullOrWhiteSpace(c)))
            {
                var validCategories = category.Where(c => !string.IsNullOrWhiteSpace(c)).ToList();
                query = query.Where(p => validCategories.Contains(p.Category));
            }

            if (!string.IsNullOrWhiteSpace(platform))
            {
                var lowerPlatform = platform.ToLower();
                query = query.Where(p => p.SupportedPlatforms.Any(sp => sp.ToLower() == lowerPlatform));
            }

            var products = await query
                .Include(p => p.Media.OrderBy(m => m.DisplayOrder))
                .OrderByDescending(p => p.Id)
                .ToListAsync();

            return Ok(products);
        }

        // GET: api/products/{id}
        [HttpGet("{id}")]
        public async Task<IActionResult> GetProductById(int id)
        {
            var product = await _context.Products
                .Include(p => p.Media.OrderBy(m => m.DisplayOrder))
                .FirstOrDefaultAsync(p => p.Id == id);

            if (product == null)
            {
                return NotFound(new { message = "Ürün bulunamadı." });
            }

            return Ok(product);
        }

        // POST: api/products (Admin Only)
        [Authorize(Roles = "Admin")]
        [HttpPost]
        public async Task<IActionResult> CreateProduct([FromForm] ProductCreateDto dto)
        {
            // Validation
            if (string.IsNullOrWhiteSpace(dto.Title))
                return BadRequest(new { message = "Ürün adı boş geçilemez." });

            if (dto.Price < 0)
                return BadRequest(new { message = "Ürün fiyatı negatif olamaz." });

            if (dto.StockQuantity < 0)
                return BadRequest(new { message = "Stok miktarı negatif olamaz." });

            var product = new Product
            {
                Title = dto.Title,
                Description = dto.Description,
                Price = dto.Price,
                StockQuantity = dto.StockQuantity,
                LicenseDurationMonths = dto.LicenseDurationMonths,
                Category = string.IsNullOrWhiteSpace(dto.Category) ? "Genel" : dto.Category,
                Tags = dto.Tags ?? new List<string>(),
                SupportedFeatures = dto.SupportedFeatures ?? new List<string>(),
                UnsupportedFeatures = dto.UnsupportedFeatures ?? new List<string>(),
                SupportedPlatforms = dto.SupportedPlatforms ?? new List<string>(),
                CreatedAt = DateTime.UtcNow
            };

            _context.Products.Add(product);
            await _context.SaveChangesAsync(); // Saves product first to get Product.Id

            // Process file uploads
            if (dto.Files != null && dto.Files.Count > 0)
            {
                var uploadsFolder = Path.Combine(_env.ContentRootPath, "wwwroot", "uploads");
                if (!Directory.Exists(uploadsFolder))
                {
                    Directory.CreateDirectory(uploadsFolder);
                }

                for (int i = 0; i < dto.Files.Count; i++)
                {
                    var file = dto.Files[i];
                    if (file.Length == 0) continue;

                    // Limit file size to 100 MB to prevent Denial of Service (DoS)
                    const long maxFileSize = 100 * 1024 * 1024; // 100 MB
                    if (file.Length > maxFileSize)
                    {
                        return BadRequest(new { message = $"Dosya boyutu çok büyük: {file.FileName}. Maksimum dosya boyutu 100 MB olmalıdır." });
                    }

                    var fileExtension = Path.GetExtension(file.FileName).ToLower();
                    
                    var allowedExtensions = new[] { ".jpg", ".jpeg", ".png", ".webp", ".mp4", ".mov", ".avi", ".webm", ".mkv" };
                    if (!allowedExtensions.Contains(fileExtension))
                    {
                        return BadRequest(new { message = $"Desteklenmeyen dosya formatı: {fileExtension}. Sadece resim ve video formatlarına izin verilmektedir." });
                    }

                    var uniqueFileName = $"{Guid.NewGuid()}{fileExtension}";
                    var filePathOnDisk = Path.Combine(uploadsFolder, uniqueFileName);

                    using (var fileStream = new FileStream(filePathOnDisk, FileMode.Create))
                    {
                        await file.CopyToAsync(fileStream);
                    }

                    // Determine media type
                    var mediaType = "Image";
                    var videoExtensions = new[] { ".mp4", ".mov", ".avi", ".webm", ".mkv" };
                    if (videoExtensions.Contains(fileExtension))
                    {
                        mediaType = "Video";
                    }

                    var isMain = false;
                    if (dto.MainImageIndex.HasValue)
                    {
                        isMain = (i == dto.MainImageIndex.Value);
                    }
                    else if (i == 0 && mediaType == "Image") // Default first image as main
                    {
                        isMain = true;
                    }

                    var productMedia = new ProductMedia
                    {
                        ProductId = product.Id,
                        FilePath = $"/uploads/{uniqueFileName}",
                        IsMain = isMain,
                        MediaType = mediaType,
                        DisplayOrder = i
                    };

                    _context.ProductMedia.Add(productMedia);
                }

                await _context.SaveChangesAsync();
            }

            // Process secure digital package file upload
            if (dto.SourceFile != null && dto.SourceFile.Length > 0)
            {
                var secureFolder = Path.Combine(Directory.GetCurrentDirectory(), "SecureDownloads");
                if (!Directory.Exists(secureFolder))
                {
                    Directory.CreateDirectory(secureFolder);
                }

                // Limit file size to 500 MB (since zip packages might be large)
                const long maxSourceFileSize = 500 * 1024 * 1024; // 500 MB
                if (dto.SourceFile.Length > maxSourceFileSize)
                {
                    return BadRequest(new { message = $"Dosya boyutu çok büyük: {dto.SourceFile.FileName}. Maksimum dosya boyutu 500 MB olmalıdır." });
                }

                var fileExtension = Path.GetExtension(dto.SourceFile.FileName).ToLower();
                var allowedExtensions = new[] { ".zip", ".rar", ".7z", ".tar", ".gz", ".msi", ".exe", ".dmg", ".pdf" };
                if (!allowedExtensions.Contains(fileExtension))
                {
                    return BadRequest(new { message = $"Desteklenmeyen yazılım paketi formatı: {fileExtension}. Sadece zip, rar, 7z vb. formatlara izin verilmektedir." });
                }

                var uniqueFileName = $"{Guid.NewGuid()}{fileExtension}";
                var filePathOnDisk = Path.Combine(secureFolder, uniqueFileName);

                using (var fileStream = new FileStream(filePathOnDisk, FileMode.Create))
                {
                    await dto.SourceFile.CopyToAsync(fileStream);
                }

                product.SourceFileName = uniqueFileName;
                await _context.SaveChangesAsync();
            }

            return CreatedAtAction(nameof(GetProductById), new { id = product.Id }, product);
        }

        // PUT: api/products/{id} (Admin Only)
        [Authorize(Roles = "Admin")]
        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateProduct(int id, [FromForm] ProductUpdateDto dto)
        {
            var product = await _context.Products
                .Include(p => p.Media)
                .FirstOrDefaultAsync(p => p.Id == id);

            if (product == null)
            {
                return NotFound(new { message = "Güncellenecek ürün bulunamadı." });
            }

            // Validation
            if (string.IsNullOrWhiteSpace(dto.Title))
                return BadRequest(new { message = "Ürün adı boş geçilemez." });

            if (dto.Price < 0)
                return BadRequest(new { message = "Ürün fiyatı negatif olamaz." });

            if (dto.StockQuantity < 0)
                return BadRequest(new { message = "Stok miktarı negatif olamaz." });

            product.Title = dto.Title;
            product.Description = dto.Description;
            product.Price = dto.Price;
            product.StockQuantity = dto.StockQuantity;
            product.LicenseDurationMonths = dto.LicenseDurationMonths;
            product.Category = string.IsNullOrWhiteSpace(dto.Category) ? "Genel" : dto.Category;
            product.Tags = dto.Tags ?? new List<string>();
            product.SupportedFeatures = dto.SupportedFeatures ?? new List<string>();
            product.UnsupportedFeatures = dto.UnsupportedFeatures ?? new List<string>();
            product.SupportedPlatforms = dto.SupportedPlatforms ?? new List<string>();

            // Media management: determine which existing media to delete
            var keepMediaIds = dto.KeepMediaIds ?? new List<int>();
            var mediaToDelete = product.Media.Where(m => !keepMediaIds.Contains(m.Id)).ToList();

            foreach (var m in mediaToDelete)
            {
                // Delete file from disk
                var filePathOnDisk = Path.Combine(_env.ContentRootPath, "wwwroot", m.FilePath.TrimStart('/'));
                if (System.IO.File.Exists(filePathOnDisk))
                {
                    try
                    {
                        System.IO.File.Delete(filePathOnDisk);
                    }
                    catch (Exception) { /* Handle log if needed */ }
                }

                _context.ProductMedia.Remove(m);
            }

            // Update existing media order
            if (dto.MediaOrder != null && dto.MediaOrder.Count > 0)
            {
                for (int i = 0; i < dto.MediaOrder.Count; i++)
                {
                    var mediaId = dto.MediaOrder[i];
                    var mediaItem = product.Media.FirstOrDefault(m => m.Id == mediaId);
                    if (mediaItem != null)
                    {
                        mediaItem.DisplayOrder = i;
                    }
                }
            }

            // Handle new uploads
            if (dto.Files != null && dto.Files.Count > 0)
            {
                var uploadsFolder = Path.Combine(_env.ContentRootPath, "wwwroot", "uploads");

                for (int i = 0; i < dto.Files.Count; i++)
                {
                    var file = dto.Files[i];
                    if (file.Length == 0) continue;

                    // Limit file size to 100 MB to prevent Denial of Service (DoS)
                    const long maxFileSize = 100 * 1024 * 1024; // 100 MB
                    if (file.Length > maxFileSize)
                    {
                        return BadRequest(new { message = $"Dosya boyutu çok büyük: {file.FileName}. Maksimum dosya boyutu 100 MB olmalıdır." });
                    }

                    var fileExtension = Path.GetExtension(file.FileName).ToLower();
                    
                    var allowedExtensions = new[] { ".jpg", ".jpeg", ".png", ".webp", ".mp4", ".mov", ".avi", ".webm", ".mkv" };
                    if (!allowedExtensions.Contains(fileExtension))
                    {
                        return BadRequest(new { message = $"Desteklenmeyen dosya formatı: {fileExtension}. Sadece resim ve video formatlarına izin verilmektedir." });
                    }

                    var uniqueFileName = $"{Guid.NewGuid()}{fileExtension}";
                    var filePathOnDisk = Path.Combine(uploadsFolder, uniqueFileName);

                    using (var fileStream = new FileStream(filePathOnDisk, FileMode.Create))
                    {
                        await file.CopyToAsync(fileStream);
                    }

                    var mediaType = "Image";
                    var videoExtensions = new[] { ".mp4", ".mov", ".avi", ".webm", ".mkv" };
                    if (videoExtensions.Contains(fileExtension))
                    {
                        mediaType = "Video";
                    }

                    var isMain = false;
                    if (dto.MainImageIndex.HasValue)
                    {
                        isMain = (i == dto.MainImageIndex.Value);
                    }

                    var productMedia = new ProductMedia
                    {
                        ProductId = product.Id,
                        FilePath = $"/uploads/{uniqueFileName}",
                        IsMain = isMain,
                        MediaType = mediaType,
                        DisplayOrder = product.Media.Count + i
                    };

                    _context.ProductMedia.Add(productMedia);
                }
            }

            await _context.SaveChangesAsync();

            // Set main image logic: Ensure exactly one main image exists if there are images
            var updatedMedia = await _context.ProductMedia.Where(m => m.ProductId == product.Id).ToListAsync();
            if (updatedMedia.Count > 0)
            {
                if (dto.MainImageId.HasValue && updatedMedia.Any(m => m.Id == dto.MainImageId.Value))
                {
                    foreach (var m in updatedMedia)
                    {
                        m.IsMain = (m.Id == dto.MainImageId.Value);
                    }
                }
                else
                {
                    var mainCount = updatedMedia.Count(m => m.IsMain);
                    if (mainCount != 1)
                    {
                        foreach (var m in updatedMedia)
                        {
                            m.IsMain = false;
                        }

                        var firstImage = updatedMedia.FirstOrDefault(m => m.MediaType == "Image");
                        if (firstImage != null)
                        {
                            firstImage.IsMain = true;
                        }
                        else if (updatedMedia.Count > 0)
                        {
                            updatedMedia[0].IsMain = true;
                        }
                    }
                }
                await _context.SaveChangesAsync();
            }

            // Handle secure digital package file upload
            if (dto.SourceFile != null && dto.SourceFile.Length > 0)
            {
                var secureFolder = Path.Combine(Directory.GetCurrentDirectory(), "SecureDownloads");
                if (!Directory.Exists(secureFolder))
                {
                    Directory.CreateDirectory(secureFolder);
                }

                // Delete old file if exists
                if (!string.IsNullOrEmpty(product.SourceFileName))
                {
                    var oldPath = Path.Combine(secureFolder, product.SourceFileName);
                    if (System.IO.File.Exists(oldPath))
                    {
                        try { System.IO.File.Delete(oldPath); } catch {}
                    }
                }

                const long maxSourceFileSize = 500 * 1024 * 1024; // 500 MB
                if (dto.SourceFile.Length > maxSourceFileSize)
                {
                    return BadRequest(new { message = $"Dosya boyutu çok büyük: {dto.SourceFile.FileName}. Maksimum dosya boyutu 500 MB olmalıdır." });
                }

                var fileExtension = Path.GetExtension(dto.SourceFile.FileName).ToLower();
                var allowedExtensions = new[] { ".zip", ".rar", ".7z", ".tar", ".gz", ".msi", ".exe", ".dmg", ".pdf" };
                if (!allowedExtensions.Contains(fileExtension))
                {
                    return BadRequest(new { message = $"Desteklenmeyen yazılım paketi formatı: {fileExtension}. Sadece zip, rar, 7z vb. formatlara izin verilmektedir." });
                }

                var uniqueFileName = $"{Guid.NewGuid()}{fileExtension}";
                var filePathOnDisk = Path.Combine(secureFolder, uniqueFileName);

                using (var fileStream = new FileStream(filePathOnDisk, FileMode.Create))
                {
                    await dto.SourceFile.CopyToAsync(fileStream);
                }

                product.SourceFileName = uniqueFileName;
            }
            else if (dto.DeleteSourceFile)
            {
                if (!string.IsNullOrEmpty(product.SourceFileName))
                {
                    var secureFolder = Path.Combine(Directory.GetCurrentDirectory(), "SecureDownloads");
                    var oldPath = Path.Combine(secureFolder, product.SourceFileName);
                    if (System.IO.File.Exists(oldPath))
                    {
                        try { System.IO.File.Delete(oldPath); } catch {}
                    }
                    product.SourceFileName = null;
                }
            }

            await _context.SaveChangesAsync();

            return Ok(product);
        }

        // DELETE: api/products/{id} (Admin Only)
        [Authorize(Roles = "Admin")]
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteProduct(int id)
        {
            var product = await _context.Products
                .Include(p => p.Media)
                .FirstOrDefaultAsync(p => p.Id == id);

            if (product == null)
            {
                return NotFound(new { message = "Silinecek ürün bulunamadı." });
            }

            // Delete physical media files from disk
            foreach (var m in product.Media)
            {
                var filePathOnDisk = Path.Combine(_env.ContentRootPath, "wwwroot", m.FilePath.TrimStart('/'));
                if (System.IO.File.Exists(filePathOnDisk))
                {
                    try
                    {
                        System.IO.File.Delete(filePathOnDisk);
                    }
                    catch (Exception) { /* Fail silently */ }
                }
            }

            // Delete secure download file from disk
            if (!string.IsNullOrEmpty(product.SourceFileName))
            {
                var filePathOnDisk = Path.Combine(Directory.GetCurrentDirectory(), "SecureDownloads", product.SourceFileName);
                if (System.IO.File.Exists(filePathOnDisk))
                {
                    try
                    {
                        System.IO.File.Delete(filePathOnDisk);
                    }
                    catch (Exception) { /* Fail silently */ }
                }
            }

            _context.Products.Remove(product);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Ürün ve bağlı tüm medya dosyaları başarıyla silindi." });
        }

        // GET: api/products/download/{productId} (Secure download for paying customers / admin)
        [Authorize]
        [HttpGet("download/{productId}")]
        public async Task<IActionResult> DownloadProduct(int productId)
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
            if (userIdClaim == null)
            {
                return Unauthorized();
            }
            var userId = int.Parse(userIdClaim.Value);

            var product = await _context.Products.FindAsync(productId);
            if (product == null)
            {
                return NotFound(new { message = "Ürün bulunamadı." });
            }

            if (string.IsNullOrEmpty(product.SourceFileName))
            {
                return BadRequest(new { message = "Bu ürün için indirilebilir bir dosya tanımlanmamış." });
            }

            // Authorization check: Admin can download directly.
            // Customers must have a Paid order containing this product.
            var isAdmin = User.IsInRole("Admin");
            if (!isAdmin)
            {
                var hasPurchased = await _context.Orders
                    .AnyAsync(o => o.UserId == userId && 
                                   o.Status == "Paid" && 
                                   o.OrderItems.Any(item => item.ProductId == productId));

                if (!hasPurchased)
                {
                    return StatusCode(StatusCodes.Status403Forbidden, new { message = "Bu ürünü indirmek için önce satın almalısınız." });
                }
            }

            var filePath = Path.Combine(Directory.GetCurrentDirectory(), "SecureDownloads", product.SourceFileName);
            if (!System.IO.File.Exists(filePath))
            {
                return NotFound(new { message = "İndirilecek dosya sunucuda bulunamadı. Lütfen destek ekibi ile iletişime geçin." });
            }

            var fileBytes = await System.IO.File.ReadAllBytesAsync(filePath);
            var safeTitle = string.Concat(product.Title.Split(Path.GetInvalidFileNameChars())).Replace(" ", "_");
            var fileExtension = Path.GetExtension(product.SourceFileName);
            
            return File(fileBytes, "application/octet-stream", $"{safeTitle}{fileExtension}");
        }
    }
}
