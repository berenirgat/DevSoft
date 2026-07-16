using System;
using System.Collections.Generic;

namespace backend.Models
{
    public class Order
    {
        public int Id { get; set; }
        public int UserId { get; set; }
        public decimal TotalPrice { get; set; }
        public string ShopierOrderNumber { get; set; } = string.Empty;
        public string Status { get; set; } = "Pending"; // "Pending", "Paid", "Failed"
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        public string BillingAddress { get; set; } = string.Empty;
        public int? DiscountCodeId { get; set; }
        public decimal DiscountApplied { get; set; }
        public decimal FinalTotal { get; set; }

        // Navigation property for order items
        public List<OrderItem> OrderItems { get; set; } = new List<OrderItem>();
        public User? User { get; set; }
    }
}
