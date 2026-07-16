using System;
using System.IO;
using System.Net;
using System.Net.Mail;
using System.Threading.Tasks;
using Microsoft.Extensions.Configuration;
using Microsoft.AspNetCore.Hosting;

namespace backend.Services
{
    public class EmailService : IEmailService
    {
        private readonly IConfiguration _configuration;
        private readonly IWebHostEnvironment _env;

        public EmailService(IConfiguration configuration, IWebHostEnvironment env)
        {
            _configuration = configuration;
            _env = env;
        }

        public async Task SendEmailAsync(string toEmail, string subject, string htmlMessage)
        {
            var smtpSection = _configuration.GetSection("Smtp");
            var server = smtpSection["Server"];
            var username = smtpSection["Username"];
            var password = smtpSection["Password"];
            var portStr = smtpSection["Port"];
            var enableSslStr = smtpSection["EnableSsl"];
            var senderEmail = smtpSection["SenderEmail"] ?? "no-reply@devsoft.com";
            var senderName = smtpSection["SenderName"] ?? "DevSoft";

            bool isSmtpConfigured = !string.IsNullOrEmpty(server) && 
                                    !string.IsNullOrEmpty(username) && 
                                    !string.IsNullOrEmpty(password);

            if (isSmtpConfigured)
            {
                try
                {
                    int port = int.TryParse(portStr, out var p) ? p : 587;
                    bool enableSsl = !bool.TryParse(enableSslStr, out var ssl) || ssl;

                    using var mail = new MailMessage();
                    mail.From = new MailAddress(senderEmail, senderName);
                    mail.To.Add(new MailAddress(toEmail));
                    mail.Subject = subject;
                    mail.Body = htmlMessage;
                    mail.IsBodyHtml = true;

                    using var smtp = new SmtpClient(server, port);
                    smtp.Credentials = new NetworkCredential(username, password);
                    smtp.EnableSsl = enableSsl;

                    await smtp.SendMailAsync(mail);
                    Console.WriteLine($"[SMTP SUCCESS] E-posta '{toEmail}' adresine gönderildi: {subject}");
                    return; // Successfully sent
                }
                catch (Exception ex)
                {
                    Console.WriteLine($"[SMTP ERROR] E-posta gönderilemedi, yerel moda geçiliyor. Hata: {ex.Message}");
                }
            }

            // Fallback: Save to wwwroot/sent_emails/
            try
            {
                var webRoot = _env.WebRootPath;
                if (string.IsNullOrEmpty(webRoot))
                {
                    // If WebRootPath is null (common in some dotnet setups if UseStaticFiles hasn't run or wwwroot folder didn't exist)
                    webRoot = Path.Combine(AppContext.BaseDirectory, "wwwroot");
                }
                var emailsDir = Path.Combine(webRoot, "sent_emails");
                if (!Directory.Exists(emailsDir))
                {
                    Directory.CreateDirectory(emailsDir);
                }

                var cleanSubject = string.Concat(subject.Split(Path.GetInvalidFileNameChars()));
                var fileName = $"email_{DateTime.Now:yyyyMMdd_HHmmss}_{Guid.NewGuid().ToString("n").Substring(0, 8)}.html";
                var filePath = Path.Combine(emailsDir, fileName);

                var debugHeader = $"<!--\nTO: {toEmail}\nSUBJECT: {subject}\nDATE: {DateTime.Now}\nSTATUS: SMTP Fallback Local Output\n-->\n";
                await File.WriteAllTextAsync(filePath, debugHeader + htmlMessage);

                Console.WriteLine($"[EMAIL FALLBACK] E-posta yerel olarak kaydedildi: /sent_emails/{fileName}");
            }
            catch (Exception ex)
            {
                Console.WriteLine($"[EMAIL ERROR] E-posta dosyaya yazılamadı: {ex.Message}");
            }
        }

        public async Task SendWelcomeEmailAsync(string toEmail, string userName)
        {
            var subject = "DevSoft'a Hoş Geldiniz!";
            var body = GetBaseTemplate(
                "Aramıza Hoş Geldiniz!",
                $"Merhaba <strong>{userName}</strong>,",
                "DevSoft platformuna başarıyla üye oldunuz. Geliştiriciler için hazırladığımız lisanslı premium yazılım ürünlerini keşfetmeye hazırsınız!",
                "Hesabınız üzerinden dilediğiniz yazılım ürünlerini sepetinize ekleyebilir, istek listenize kaydedebilir ve satın aldıktan sonra lisanslarınızı yönetebilirsiniz. Lisanslarınız satın alımı takip eden 24 saat içerisinde aktif hale gelmektedir.",
                "<a href=\"http://localhost:5173\" class=\"button\">Ürünleri Keşfet</a>"
            );

            await SendEmailAsync(toEmail, subject, body);
        }

        public async Task SendPasswordResetEmailAsync(string toEmail, string resetLink)
        {
            var subject = "DevSoft Şifre Sıfırlama Talebi";
            var body = GetBaseTemplate(
                "Şifre Sıfırlama Talebi",
                "Merhaba,",
                "DevSoft hesabınız için bir şifre sıfırlama talebinde bulundunuz. Aşağıdaki butona tıklayarak şifrenizi sıfırlayabilirsiniz.",
                "Bu link güvenlik nedeniyle 1 saat boyunca geçerli olacaktır. Şifre sıfırlama talebini siz yapmadıysanız lütfen bu e-postayı dikkate almayınız.",
                $"<a href=\"{resetLink}\" class=\"button\">Şifremi Sıfırla</a>"
            );

            await SendEmailAsync(toEmail, subject, body);
        }

        public async Task SendWishlistDiscountEmailAsync(string toEmail, string userName, string productTitle, string discountCode, decimal originalPrice, decimal newPrice)
        {
            var subject = $"İstek Listenizdeki {productTitle} Ürününde İndirim Fırsatı!";
            var body = GetBaseTemplate(
                "İstek Listenizde İndirim!",
                $"Merhaba <strong>{userName}</strong>,",
                $"İstek listenizde yer alan <strong>{productTitle}</strong> ürünü için yeni bir indirim kodu oluşturuldu!",
                $"Orijinal fiyatı <strong>{originalPrice:N2} TL</strong> olan bu ürünü, <strong>{discountCode}</strong> indirim kodu ile sadece <strong>{newPrice:N2} TL</strong> ödeyerek satın alabilirsiniz.",
                "<a href=\"http://localhost:5173\" class=\"button\">Sepete Ekle & İndirimi Kullan</a>"
            );

            await SendEmailAsync(toEmail, subject, body);
        }

        private string GetBaseTemplate(string title, string greeting, string p1, string p2, string callToActionHtml)
        {
            return $@"
<!DOCTYPE html>
<html>
<head>
    <meta charset=""utf-8"">
    <title>{title}</title>
    <style>
        body {{
            background-color: #0a0a0a;
            color: #e5e7eb !important;
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            margin: 0;
            padding: 0;
        }}
        .container {{
            max-width: 600px;
            margin: 40px auto;
            background-color: #121212;
            color: #e5e7eb !important;
            border: 1px solid #1a1a1a;
            border-radius: 16px;
            padding: 40px;
            box-shadow: 0 10px 30px rgba(0,0,0,0.5);
        }}
        .header {{
            text-align: center;
            border-bottom: 1px solid #1a1a1a;
            padding-bottom: 20px;
            margin-bottom: 30px;
        }}
        .logo {{
            font-size: 24px;
            font-weight: 900;
            color: #22d3ee !important;
            letter-spacing: 2px;
            text-decoration: none;
        }}
        h1 {{
            color: #ffffff !important;
            font-size: 22px;
            font-weight: 800;
            margin-top: 0;
            margin-bottom: 20px;
        }}
        p {{
            color: #e5e7eb !important;
            font-size: 15px;
            line-height: 1.6;
            margin-bottom: 20px;
        }}
        strong {{
            color: #ffffff !important;
        }}
        .cta {{
            text-align: center;
            margin: 35px 0;
        }}
        .button {{
            background: linear-gradient(to right, #0891b2, #0d9488);
            color: #ffffff !important;
            padding: 14px 30px;
            text-decoration: none;
            font-weight: bold;
            font-size: 14px;
            border-radius: 10px;
            box-shadow: 0 4px 15px rgba(8,145,178,0.3);
            display: inline-block;
            text-transform: uppercase;
            letter-spacing: 1px;
        }}
        .footer {{
            text-align: center;
            margin-top: 40px;
            border-top: 1px solid #1a1a1a;
            padding-top: 20px;
            font-size: 11px;
            color: #737373 !important;
            text-transform: uppercase;
            letter-spacing: 1px;
        }}
    </style>
</head>
<body>
    <div class=""container"">
        <div class=""header"">
            <span class=""logo"">DEVSOFT</span>
        </div>
        <h1>{title}</h1>
        <p>{greeting}</p>
        <p>{p1}</p>
        <p>{p2}</p>
        <div class=""cta"">
            {callToActionHtml}
        </div>
        <div class=""footer"">
            &copy; 2026 DevSoft Yazılım Mağazası. Tüm Hakları Saklıdır.
        </div>
    </div>
</body>
</html>";
        }

        public async Task SendSupportTicketEmailAsync(string fromEmail, string fromName, string subject, string message)
        {
            var smtpSection = _configuration.GetSection("Smtp");
            var supportEmail = smtpSection["Username"] ?? "devsoft.supportteam@gmail.com";

            var emailSubject = $"[DESTEK TALEBİ] {subject}";
            var body = GetBaseTemplate(
                "Yeni Destek Talebi",
                "Sayın Destek Ekibi,",
                $"Kullanıcı <strong>{fromName}</strong> ({fromEmail}) yeni bir destek talebi gönderdi.",
                $"<strong>Konu:</strong> {subject}<br/><br/><strong>Mesaj:</strong><br/>{System.Web.HttpUtility.HtmlEncode(message).Replace("\n", "<br/>")}",
                $"<a href=\"mailto:{fromEmail}\" class=\"button\">Kullanıcıya Yanıt Yaz</a>"
            );

            await SendEmailAsync(supportEmail, emailSubject, body);
        }

        public async Task SendSupportTicketConfirmationEmailAsync(string toEmail, string userName, string ticketSubject)
        {
            var subject = "Destek Talebiniz Alındı - DevSoft";
            var body = GetBaseTemplate(
                "Talebiniz Alındı",
                $"Merhaba <strong>{userName}</strong>,",
                $"<strong>\"{System.Web.HttpUtility.HtmlEncode(ticketSubject)}\"</strong> konulu destek talebiniz başarıyla ekibimize ulaşmıştır.",
                "Destek ekibimiz mesajınızı inceleyerek en kısa sürede (genellikle 24 saat içinde) bu e-posta adresi üzerinden size geri dönüş sağlayacaktır. Bizi tercih ettiğiniz için teşekkür ederiz.",
                "<a href=\"http://localhost:5173\" class=\"button\">DevSoft Ana Sayfa</a>"
            );

            await SendEmailAsync(toEmail, subject, body);
        }
    }
}
