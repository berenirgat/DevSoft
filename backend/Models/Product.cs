using System;
using System.Collections.Generic;

namespace backend.Models
{
    public class Product
    {
        public int Id { get; set; }
        public string Title { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public decimal Price { get; set; }
        public int StockQuantity { get; set; }
        public int LicenseDurationMonths { get; set; } = 12;
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        public string Category { get; set; } = "Genel";
        public List<string> Tags { get; set; } = new List<string>();
        public List<string> SupportedFeatures { get; set; } = new List<string>();
        public List<string> UnsupportedFeatures { get; set; } = new List<string>();
        public List<string> SupportedPlatforms { get; set; } = new List<string>();

        // Navigation property for Media items
        public List<ProductMedia> Media { get; set; } = new List<ProductMedia>();

        public string? SourceFileName { get; set; }
    }
}
