using Microsoft.AspNetCore.Mvc;
using backend.DTOs;
using backend.Services;
using System;
using System.Threading.Tasks;

namespace backend.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class SupportController : ControllerBase
    {
        private readonly IEmailService _emailService;

        public SupportController(IEmailService emailService)
        {
            _emailService = emailService;
        }

        [HttpPost("contact")]
        public async Task<IActionResult> Contact([FromBody] ContactRequestDto dto)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            try
            {
                // Send support email to admin and confirmation email to user in parallel
                var sendAdminTask = _emailService.SendSupportTicketEmailAsync(dto.Email, dto.Name, dto.Subject, dto.Message);
                var sendUserTask = _emailService.SendSupportTicketConfirmationEmailAsync(dto.Email, dto.Name, dto.Subject);

                await Task.WhenAll(sendAdminTask, sendUserTask);

                return Ok(new { message = "Mesajınız başarıyla iletildi." });
            }
            catch (Exception ex)
            {
                Console.WriteLine($"[SUPPORT ERROR] Destek mesajı gönderilirken hata oluştu: {ex.Message}");
                // Fallback: even if SMTP fails or experiences an issue, we don't block the user.
                // We've already written a fallback inside SendEmailAsync which saves locally.
                return Ok(new { message = "Mesajınız alındı (Yerel olarak kaydedildi)." });
            }
        }
    }
}
