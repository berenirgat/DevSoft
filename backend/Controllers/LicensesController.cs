using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Authorization;
using backend.Data;
using backend.Models;
using backend.DTOs;
using System.Security.Claims;
using System.Threading.Tasks;
using System.Linq;
using System;

namespace backend.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class LicensesController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public LicensesController(ApplicationDbContext context)
        {
            _context = context;
        }

        private int GetCurrentUserId()
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
            if (userIdClaim == null) throw new UnauthorizedAccessException();
            return int.Parse(userIdClaim.Value);
        }

        // GET: api/licenses/my-licenses (Authorized)
        [Authorize]
        [HttpGet("my-licenses")]
        public async Task<IActionResult> GetMyLicenses()
        {
            try
            {
                var userId = GetCurrentUserId();
                var licenses = await _context.Licenses
                    .Where(l => l.UserId == userId)
                    .Include(l => l.Product)
                    .ThenInclude(p => p!.Media)
                    .OrderByDescending(l => l.Id)
                    .ToListAsync();

                var response = licenses.Select(l => {
                    var mainMedia = l.Product?.Media?.FirstOrDefault(m => m.IsMain) ?? l.Product?.Media?.FirstOrDefault();
                    return new MyLicenseResponseDto
                    {
                        Id = l.Id,
                        LicenseKey = l.LicenseKey,
                        ProductId = l.ProductId,
                        ProductTitle = l.Product?.Title ?? "Bilinmeyen Ürün",
                        ProductImage = mainMedia?.FilePath,
                        HardwareId = l.HardwareId,
                        IsActivated = l.IsActivated,
                        StartDate = l.StartDate,
                        EndDate = l.EndDate,
                        Status = l.Status,
                        DurationMonths = l.Product?.LicenseDurationMonths ?? 12,
                        HasSourceFile = !string.IsNullOrEmpty(l.Product?.SourceFileName)
                    };
                }).ToList();

                return Ok(response);
            }
            catch (UnauthorizedAccessException)
            {
                return Unauthorized();
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Lisanslar alınırken bir hata oluştu.", error = ex.Message });
            }
        }

        // POST: api/licenses/activate-start/{id} (Authorized)
        [Authorize]
        [HttpPost("activate-start/{id}")]
        public async Task<IActionResult> ActivateLicenseStart(int id)
        {
            try
            {
                var userId = GetCurrentUserId();
                var license = await _context.Licenses.FirstOrDefaultAsync(l => l.Id == id && l.UserId == userId);
                if (license == null)
                {
                    return NotFound(new { message = "Lisans bulunamadı." });
                }

                if (DateTime.UtcNow >= license.StartDate)
                {
                    return BadRequest(new { message = "Bu lisans zaten başlamış durumda." });
                }

                var duration = license.EndDate - license.StartDate;
                license.StartDate = DateTime.UtcNow;
                license.EndDate = DateTime.UtcNow + duration;

                await _context.SaveChangesAsync();

                return Ok(new 
                { 
                    message = "Lisansınız başarıyla aktifleştirildi ve süresi başladı!",
                    startDate = license.StartDate,
                    endDate = license.EndDate
                });
            }
            catch (UnauthorizedAccessException)
            {
                return Unauthorized();
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Lisans aktifleştirilirken sunucu hatası oluştu.", error = ex.Message });
            }
        }

        // POST: api/licenses/validate (Public - Software Activation)
        [HttpPost("validate")]
        public async Task<IActionResult> ValidateLicense([FromBody] ValidateLicenseRequestDto dto)
        {
            try
            {
                if (string.IsNullOrWhiteSpace(dto.LicenseKey))
                {
                    return BadRequest(new { isValid = false, message = "Lisans anahtarı boş olamaz." });
                }

                if (string.IsNullOrWhiteSpace(dto.HardwareId))
                {
                    return BadRequest(new { isValid = false, message = "Cihaz kimliği (HardwareId) boş olamaz." });
                }

                var license = await _context.Licenses
                    .Include(l => l.Product)
                    .FirstOrDefaultAsync(l => l.LicenseKey == dto.LicenseKey);

                if (license == null)
                {
                    return NotFound(new { isValid = false, message = "Geçersiz lisans anahtarı." });
                }

                if (license.Status != "Active")
                {
                    return BadRequest(new { isValid = false, message = $"Lisans aktif durumda değil. Mevcut Durum: {license.Status}" });
                }

                if (DateTime.UtcNow < license.StartDate)
                {
                    return BadRequest(new { isValid = false, message = "Lisans süresi henüz başlamadı. Kullanıcı panelinden lisansı hemen aktifleştirebilirsiniz." });
                }

                if (DateTime.UtcNow > license.EndDate)
                {
                    license.Status = "Expired";
                    await _context.SaveChangesAsync();
                    return BadRequest(new { isValid = false, message = "Lisans süresi dolmuştur." });
                }

                // If not activated yet, activate it and lock to this HardwareId
                if (!license.IsActivated)
                {
                    license.HardwareId = dto.HardwareId;
                    license.IsActivated = true;
                    await _context.SaveChangesAsync();
                    return Ok(new { isValid = true, message = "Lisans başarıyla aktifleştirildi!" });
                }

                // If already activated, check matching HardwareId
                if (license.HardwareId != dto.HardwareId)
                {
                    return BadRequest(new { isValid = false, message = "Bu lisans anahtarı başka bir cihazda kullanılmaktadır." });
                }

                return Ok(new { isValid = true, message = "Lisans doğrulandı." });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { isValid = false, message = "Doğrulama sırasında sunucu hatası oluştu.", error = ex.Message });
            }
        }
    }
}
