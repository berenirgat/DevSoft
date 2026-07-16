using System.Threading.Tasks;

namespace backend.Services
{
    public interface IEmailService
    {
        Task SendEmailAsync(string toEmail, string subject, string htmlMessage);
        Task SendWelcomeEmailAsync(string toEmail, string userName);
        Task SendPasswordResetEmailAsync(string toEmail, string resetLink);
        Task SendWishlistDiscountEmailAsync(string toEmail, string userName, string productTitle, string discountCode, decimal originalPrice, decimal newPrice);
        Task SendSupportTicketEmailAsync(string fromEmail, string fromName, string subject, string message);
        Task SendSupportTicketConfirmationEmailAsync(string toEmail, string userName, string ticketSubject);
    }
}
