using System;

namespace backend.Models
{
    public class DiscountCode
    {
        public int Id { get; set; }
        public string Code { get; set; } = string.Empty;
        
        // "Percentage" or "Fixed"
        public string DiscountType { get; set; } = "Percentage"; 
        public decimal DiscountValue { get; set; }
        
        public bool IsActive { get; set; } = true;
        public int MaxUses { get; set; } = 0; // 0 means unlimited
        public int CurrentUses { get; set; } = 0;

        // Restrictions
        public string? ApplicableCategory { get; set; }
        public int? ApplicableProductId { get; set; }
        public List<int>? ApplicableProductIds { get; set; }
        
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }
}
