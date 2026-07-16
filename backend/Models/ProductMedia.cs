namespace backend.Models
{
    public class ProductMedia
    {
        public int Id { get; set; }
        public int ProductId { get; set; }
        public string FilePath { get; set; } = string.Empty; // Relative URL path (e.g. "/uploads/filename.jpg")
        public bool IsMain { get; set; } = false; // Is cover photo
        public string MediaType { get; set; } = "Image"; // "Image" or "Video"
        public int DisplayOrder { get; set; } = 0; // Ordering sequence
    }
}
