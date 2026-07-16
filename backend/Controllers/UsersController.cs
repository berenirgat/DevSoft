using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Authorization;
using backend.Data;
using backend.Models;
using System.Security.Claims;
using System.Threading.Tasks;
using System.Text.RegularExpressions;

namespace backend.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class UsersController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public UsersController(ApplicationDbContext context)
        {
            _context = context;
        }

        [HttpPut("profile")]
        public async Task<IActionResult> UpdateProfile([FromBody] UpdateProfileDto dto)
        {
            var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");
            var user = await _context.Users.FindAsync(userId);
            
            if (user == null) return NotFound(new { message = "Kullanıcı bulunamadı." });

            if (string.IsNullOrWhiteSpace(dto.Name) || string.IsNullOrWhiteSpace(dto.Email))
            {
                return BadRequest(new { message = "İsim ve e-posta alanları boş bırakılamaz." });
            }

            if (!Regex.IsMatch(dto.Email, @"^[^@\s]+@[^@\s]+\.[^@\s]+$"))
            {
                return BadRequest(new { message = "Geçersiz e-posta formatı." });
            }

            // Check if email is taken by someone else
            var emailExists = await _context.Users.AnyAsync(u => u.Email.ToLower() == dto.Email.ToLower() && u.Id != userId);
            if (emailExists)
            {
                return BadRequest(new { message = "Bu e-posta adresi zaten başka bir hesap tarafından kullanılıyor." });
            }

            user.Name = dto.Name;
            user.Email = dto.Email;
            user.BillingAddress = dto.BillingAddress ?? string.Empty;
            
            await _context.SaveChangesAsync();

            return Ok(new { message = "Profiliniz başarıyla güncellendi.", user = new { user.Id, user.Name, user.Email, user.Role, user.BillingAddress } });
        }

        [HttpPut("password")]
        public async Task<IActionResult> ChangePassword([FromBody] ChangePasswordDto dto)
        {
            var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");
            var user = await _context.Users.FindAsync(userId);
            
            if (user == null) return NotFound(new { message = "Kullanıcı bulunamadı." });

            if (string.IsNullOrWhiteSpace(dto.OldPassword) || string.IsNullOrWhiteSpace(dto.NewPassword))
            {
                return BadRequest(new { message = "Mevcut şifre ve yeni şifre alanları boş bırakılamaz." });
            }

            if (!Regex.IsMatch(dto.NewPassword, @"^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{8,}$"))
            {
                return BadRequest(new { message = "Yeni şifre en az 8 karakter uzunluğunda olmalı ve en az 1 harf ile 1 rakam içermelidir." });
            }

            if (!BCrypt.Net.BCrypt.Verify(dto.OldPassword, user.PasswordHash))
            {
                return BadRequest(new { message = "Mevcut şifreniz yanlış." });
            }

            user.PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.NewPassword);
            
            await _context.SaveChangesAsync();

            return Ok(new { message = "Şifreniz başarıyla güncellendi." });
        }

        [HttpDelete("account")]
        public async Task<IActionResult> DeleteAccount()
        {
            var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "0");
            var user = await _context.Users.FindAsync(userId);
            
            if (user == null) return NotFound(new { message = "Kullanıcı bulunamadı." });

            // Due to Cascade Delete configured in DbContext, deleting user will also delete their CartItems and Orders.
            _context.Users.Remove(user);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Hesabınız başarıyla silindi." });
        }
    }

    public class UpdateProfileDto
    {
        public string Name { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string? BillingAddress { get; set; }
    }

    public class ChangePasswordDto
    {
        public string OldPassword { get; set; } = string.Empty;
        public string NewPassword { get; set; } = string.Empty;
    }
}
