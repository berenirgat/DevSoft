using Microsoft.AspNetCore.Http;
using System.Collections.Generic;

namespace backend.DTOs
{
    public class ProductCreateDto
    {
        public string Title { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public decimal Price { get; set; }
        public int StockQuantity { get; set; }
        public List<IFormFile>? Files { get; set; }
        public int? MainImageIndex { get; set; } // Index of the main image in Files list
        public string? Category { get; set; }
        public List<string>? Tags { get; set; }
        public List<string>? SupportedFeatures { get; set; }
        public List<string>? UnsupportedFeatures { get; set; }
        public List<string>? SupportedPlatforms { get; set; }
        public int LicenseDurationMonths { get; set; } = 12;
        public IFormFile? SourceFile { get; set; }
    }

    public class ProductUpdateDto
    {
        public string Title { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public decimal Price { get; set; }
        public int StockQuantity { get; set; }
        public List<IFormFile>? Files { get; set; }
        public int? MainImageIndex { get; set; }
        public List<int>? KeepMediaIds { get; set; } // IDs of existing media to keep
        public int? MainImageId { get; set; } // ID of the existing media to be set as main cover
        public List<int>? MediaOrder { get; set; } // Sequence of media IDs
        public string? Category { get; set; }
        public List<string>? Tags { get; set; }
        public List<string>? SupportedFeatures { get; set; }
        public List<string>? UnsupportedFeatures { get; set; }
        public List<string>? SupportedPlatforms { get; set; }
        public int LicenseDurationMonths { get; set; } = 12;
        public IFormFile? SourceFile { get; set; }
        public bool DeleteSourceFile { get; set; }
    }
}
