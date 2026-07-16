namespace backend.DTOs
{
    public class CartAddDto
    {
        public int ProductId { get; set; }
        public int Quantity { get; set; }
    }

    public class CartUpdateDto
    {
        public int Quantity { get; set; }
    }

    public class CartItemResponseDto
    {
        public int Id { get; set; }
        public int ProductId { get; set; }
        public string ProductTitle { get; set; } = string.Empty;
        public decimal ProductPrice { get; set; }
        public string ProductMainImage { get; set; } = string.Empty;
        public int Quantity { get; set; }
        public int StockQuantity { get; set; }
    }
}
