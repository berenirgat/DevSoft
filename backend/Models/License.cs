using System;

namespace backend.Models
{
    public class License
    {
        public int Id { get; set; }
        public string LicenseKey { get; set; } = string.Empty;
        public int ProductId { get; set; }
        public int UserId { get; set; }
        public int OrderId { get; set; }
        public string? HardwareId { get; set; }
        public bool IsActivated { get; set; }
        public DateTime StartDate { get; set; }
        public DateTime EndDate { get; set; }
        public string Status { get; set; } = "Active"; // "Active", "Suspended", "Expired"

        // Navigation properties
        public Product? Product { get; set; }
        public User? User { get; set; }
        public Order? Order { get; set; }
    }
}
