namespace backend.DTOs
{
    public class CheckoutRequestDto
    {
        public string BillingAddress { get; set; } = string.Empty;
        public bool SaveAddressToProfile { get; set; }
        public string? DiscountCode { get; set; }
    }

    public class ValidateDiscountRequestDto
    {
        public string Code { get; set; } = string.Empty;
    }
}
