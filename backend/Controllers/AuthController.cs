using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Microsoft.AspNetCore.Authorization;
using backend.Data;
using backend.Models;
using backend.DTOs;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using System.Threading.Tasks;
using System.Linq;
using System.Text.RegularExpressions;

using backend.Services;

namespace backend.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        private readonly IConfiguration _configuration;
        private readonly IEmailService _emailService;

        private static readonly System.Collections.Concurrent.ConcurrentDictionary<string, (string Email, DateTime Expiry)> ResetTokens = 
            new System.Collections.Concurrent.ConcurrentDictionary<string, (string Email, DateTime Expiry)>();

        public AuthController(ApplicationDbContext context, IConfiguration configuration, IEmailService emailService)
        {
            _context = context;
            _configuration = configuration;
            _emailService = emailService;
        }

        [HttpPost("register")]
        public async Task<IActionResult> Register([FromBody] RegisterDto dto)
        {
            if (string.IsNullOrWhiteSpace(dto.Email) || string.IsNullOrWhiteSpace(dto.Password) || string.IsNullOrWhiteSpace(dto.Name))
            {
                return BadRequest(new { message = "İsim, e-posta ve şifre alanları boş bırakılamaz." });
            }

            if (!Regex.IsMatch(dto.Email, @"^[^@\s]+@[^@\s]+\.[^@\s]+$"))
            {
                return BadRequest(new { message = "Geçersiz e-posta formatı." });
            }

            if (!Regex.IsMatch(dto.Password, @"^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{8,}$"))
            {
                return BadRequest(new { message = "Şifre en az 8 karakter uzunluğunda olmalı ve en az 1 harf ile 1 rakam içermelidir." });
            }

            var emailExists = await _context.Users.AnyAsync(u => u.Email.ToLower() == dto.Email.ToLower());
            if (emailExists)
            {
                return BadRequest(new { message = "Bu e-posta adresi zaten kullanımda." });
            }

            var hashedPassword = BCrypt.Net.BCrypt.HashPassword(dto.Password);

            var user = new User
            {
                Name = dto.Name,
                Email = dto.Email,
                PasswordHash = hashedPassword,
                Role = "Customer" // Default role is Customer
            };

            _context.Users.Add(user);
            await _context.SaveChangesAsync();

            try
            {
                await _emailService.SendWelcomeEmailAsync(user.Email, user.Name);
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Welcome email sending failed: {ex.Message}");
            }

            return Ok(new { message = "Kayıt işlemi başarıyla tamamlandı. Giriş yapabilirsiniz." });
        }

        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] LoginDto dto)
        {
            if (string.IsNullOrWhiteSpace(dto.Email) || string.IsNullOrWhiteSpace(dto.Password))
            {
                return BadRequest(new { message = "E-posta ve şifre alanları zorunludur." });
            }

            var user = await _context.Users.FirstOrDefaultAsync(u => u.Email.ToLower() == dto.Email.ToLower());
            if (user == null || !BCrypt.Net.BCrypt.Verify(dto.Password, user.PasswordHash))
            {
                return Unauthorized(new { message = "Hatalı e-posta veya şifre." });
            }

            var token = GenerateJwtToken(user);

            return Ok(new AuthResponseDto
            {
                Token = token,
                Id = user.Id,
                Name = user.Name,
                Email = user.Email,
                Role = user.Role
            });
        }

        [Authorize]
        [HttpGet("me")]
        public async Task<IActionResult> GetCurrentUser()
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
            if (userIdClaim == null)
            {
                return Unauthorized();
            }

            var userId = int.Parse(userIdClaim.Value);
            var user = await _context.Users.FindAsync(userId);

            if (user == null)
            {
                return NotFound(new { message = "Kullanıcı bulunamadı." });
            }

            return Ok(new
            {
                user.Id,
                user.Name,
                user.Email,
                user.Role,
                user.BillingAddress
            });
        }

        [HttpPost("forgot-password")]
        public async Task<IActionResult> ForgotPassword([FromBody] ForgotPasswordDto dto)
        {
            if (string.IsNullOrWhiteSpace(dto.Email))
            {
                return BadRequest(new { message = "E-posta adresi zorunludur." });
            }

            var user = await _context.Users.FirstOrDefaultAsync(u => u.Email.ToLower() == dto.Email.ToLower());
            if (user == null)
            {
                // To prevent email enumeration, return Ok anyway (security best practice)
                return Ok(new { message = "Eğer bu e-posta adresi sistemimizde kayıtlı ise, şifre sıfırlama bağlantısı gönderilecektir." });
            }

            var token = Guid.NewGuid().ToString("n");
            var expiry = DateTime.UtcNow.AddHours(1);
            ResetTokens[token] = (user.Email, expiry);

            var resetLink = $"http://localhost:5173/reset-password?token={token}";
            try
            {
                await _emailService.SendPasswordResetEmailAsync(user.Email, resetLink);
            }
            catch (Exception ex)
            {
                Console.WriteLine($"ForgotPassword email error: {ex.Message}");
                return StatusCode(500, new { message = "E-posta gönderilemedi." });
            }

            return Ok(new { message = "Eğer bu e-posta adresi sistemimizde kayıtlı ise, şifre sıfırlama bağlantısı gönderilecektir." });
        }

        [HttpPost("reset-password")]
        public async Task<IActionResult> ResetPassword([FromBody] ResetPasswordDto dto)
        {
            if (string.IsNullOrWhiteSpace(dto.Token) || string.IsNullOrWhiteSpace(dto.NewPassword))
            {
                return BadRequest(new { message = "Token ve yeni şifre alanları zorunludur." });
            }

            if (!ResetTokens.TryGetValue(dto.Token, out var val))
            {
                return BadRequest(new { message = "Geçersiz veya süresi dolmuş şifre sıfırlama bağlantısı." });
            }

            if (DateTime.UtcNow > val.Expiry)
            {
                ResetTokens.TryRemove(dto.Token, out _);
                return BadRequest(new { message = "Şifre sıfırlama bağlantısının süresi dolmuş." });
            }

            var user = await _context.Users.FirstOrDefaultAsync(u => u.Email.ToLower() == val.Email.ToLower());
            if (user == null)
            {
                ResetTokens.TryRemove(dto.Token, out _);
                return NotFound(new { message = "Kullanıcı bulunamadı." });
            }

            if (!Regex.IsMatch(dto.NewPassword, @"^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{8,}$"))
            {
                return BadRequest(new { message = "Şifre en az 8 karakter uzunluğunda olmalı ve en az 1 harf ile 1 rakam içermelidir." });
            }

            user.PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.NewPassword);
            await _context.SaveChangesAsync();

            ResetTokens.TryRemove(dto.Token, out _);

            return Ok(new { message = "Şifreniz başarıyla sıfırlandı. Yeni şifrenizle giriş yapabilirsiniz." });
        }

        private string GenerateJwtToken(User user)
        {
            var claims = new[]
            {
                new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
                new Claim(ClaimTypes.Name, user.Name),
                new Claim(ClaimTypes.Email, user.Email),
                new Claim(ClaimTypes.Role, user.Role)
            };

            var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_configuration["Jwt:Key"] ?? "DefaultSuperSecretKeyForECommerceWebSiteProject2026!"));
            var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

            var token = new JwtSecurityToken(
                issuer: _configuration["Jwt:Issuer"] ?? "http://localhost:5000",
                audience: _configuration["Jwt:Audience"] ?? "http://localhost:5173",
                claims: claims,
                expires: DateTime.UtcNow.AddDays(1), // Changed to 1 day for security
                signingCredentials: creds
            );

            return new JwtSecurityTokenHandler().WriteToken(token);
        }
    }
}
