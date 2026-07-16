using System.ComponentModel.DataAnnotations;

namespace backend.DTOs
{
    public class ContactRequestDto
    {
        [Required(ErrorMessage = "Ad Soyad alanı zorunludur.")]
        public string Name { get; set; } = string.Empty;

        [Required(ErrorMessage = "E-posta adresi zorunludur.")]
        [EmailAddress(ErrorMessage = "Geçersiz e-posta formatı.")]
        public string Email { get; set; } = string.Empty;

        [Required(ErrorMessage = "Konu alanı zorunludur.")]
        public string Subject { get; set; } = string.Empty;

        [Required(ErrorMessage = "Mesaj alanı zorunludur.")]
        public string Message { get; set; } = string.Empty;
    }
}
