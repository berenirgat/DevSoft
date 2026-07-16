using System;

namespace backend.DTOs
{
    public class ValidateLicenseRequestDto
    {
        public string LicenseKey { get; set; } = string.Empty;
        public string HardwareId { get; set; } = string.Empty;
    }

    public class MyLicenseResponseDto
    {
        public int Id { get; set; }
        public string LicenseKey { get; set; } = string.Empty;
        public int ProductId { get; set; }
        public string ProductTitle { get; set; } = string.Empty;
        public string? ProductImage { get; set; }
        public string? HardwareId { get; set; }
        public bool IsActivated { get; set; }
        public DateTime StartDate { get; set; }
        public DateTime EndDate { get; set; }
        public string Status { get; set; } = string.Empty;
        public int DurationMonths { get; set; }
        public bool HasSourceFile { get; set; }
    }
}
