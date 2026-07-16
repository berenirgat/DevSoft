using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Net.Http.Headers;
using System.Text;
using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using backend.Data;
using System.Linq;
using System.Security.Claims;

namespace backend.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AiController : ControllerBase
    {
        private readonly IHttpClientFactory _httpClientFactory;
        private readonly IConfiguration _configuration;
        private readonly ApplicationDbContext _context;

        public AiController(IHttpClientFactory httpClientFactory, IConfiguration configuration, ApplicationDbContext context)
        {
            _httpClientFactory = httpClientFactory;
            _configuration = configuration;
            _context = context;
        }

        [Authorize(Roles = "Admin")]
        [HttpPost("generate-product")]
        public async Task<IActionResult> GenerateProductContent([FromBody] AiGenerateRequest request)
        {
            if (string.IsNullOrWhiteSpace(request.Title))
                return BadRequest(new { message = "Ürün adı boş olamaz." });

            var apiKey = _configuration["OpenAI:ApiKey"];
            if (string.IsNullOrEmpty(apiKey))
                return StatusCode(500, new { message = "API anahtarı yapılandırılmamış." });

            var client = _httpClientFactory.CreateClient();
            client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", apiKey);
            // OpenRouter optionally requires HTTP Referer
            client.DefaultRequestHeaders.Add("HTTP-Referer", "http://localhost:5173");

            var systemPrompt = @"Sen bir yazılım ürünleri e-ticaret mağazasının asistanısın. 
Kullanıcı sana sadece ürünün adını verecek.
Senin görevin:
1. Bu yazılım ürünü için profesyonel, SEO uyumlu ve özellikleri listeleyen teknik bir ürün açıklaması (description) oluşturmak.
2. Bu yazılımın tahmini makul bir satış fiyatını (price) TRY cinsinden önermek.
3. Ürünün ait olduğu genel yazılım kategorisini (category) belirlemek (örn: E-Ticaret, API, UI Kit).
4. Ürünle ilgili 3-5 adet anahtar kelimeyi etiket (tags) olarak virgülle ayrılmış bir string dizi (array of string) formatında dönmek.
5. Ürünün desteklediği özellikleri (supportedFeatures) string dizi olarak dönmek.
6. Ürünün desteklemediği veya içermediği özellikleri (unsupportedFeatures) string dizi olarak dönmek.
SADECE JSON formatında bir yanıt ver ve Markdown backtickleri KULLANMA.
Örnek Yanıt:
{
    ""description"": ""Redis tabanlı süper hızlı önbellek yönetim aracı..."",
    ""price"": 1499.00,
    ""category"": ""Veritabanı Araçları"",
    ""tags"": [""Redis"", ""Cache"", ""Performans""],
    ""supportedFeatures"": [""Yüksek hız"", ""Gelişmiş analitik"", ""Kolay API entegrasyonu""],
    ""unsupportedFeatures"": [""Çoklu dil desteği yok"", ""GraphQL henüz desteklenmiyor""]
}";

            var openAiRequest = new
            {
                model = "openai/gpt-3.5-turbo",
                messages = new[]
                {
                    new { role = "system", content = systemPrompt },
                    new { role = "user", content = request.Title }
                },
                temperature = 0.7
            };

            var content = new StringContent(JsonSerializer.Serialize(openAiRequest), Encoding.UTF8, "application/json");

            // Key is OpenRouter key (sk-or-v1-...), so we use OpenRouter endpoint to reach OpenAI
            var url = apiKey.StartsWith("sk-or") ? "https://openrouter.ai/api/v1/chat/completions" : "https://api.openai.com/v1/chat/completions";
            if(!apiKey.StartsWith("sk-or")) {
                openAiRequest = new
                {
                    model = "gpt-3.5-turbo",
                    messages = new[]
                    {
                        new { role = "system", content = systemPrompt },
                        new { role = "user", content = request.Title }
                    },
                    temperature = 0.7
                };
                content = new StringContent(JsonSerializer.Serialize(openAiRequest), Encoding.UTF8, "application/json");
            }

            var response = await client.PostAsync(url, content);

            if (!response.IsSuccessStatusCode)
            {
                var errResponse = await response.Content.ReadAsStringAsync();
                return StatusCode((int)response.StatusCode, new { message = "AI servisine bağlanılamadı.", details = errResponse });
            }

            var responseJson = await response.Content.ReadAsStringAsync();
            var openAiResponse = JsonSerializer.Deserialize<JsonElement>(responseJson);

            try
            {
                var responseMessage = openAiResponse
                    .GetProperty("choices")[0]
                    .GetProperty("message")
                    .GetProperty("content")
                    .GetString();

                if (responseMessage == null)
                {
                    return StatusCode(500, new { message = "AI servisinden geçersiz yanıt geldi." });
                }

                // Cleanup potential markdown blocks from response
                if (responseMessage.StartsWith("```json"))
                {
                    responseMessage = responseMessage.Substring(7);
                }
                if (responseMessage.EndsWith("```"))
                {
                    responseMessage = responseMessage.Substring(0, responseMessage.Length - 3);
                }
                responseMessage = responseMessage.Trim();

                var result = JsonSerializer.Deserialize<AiGenerateResponse>(responseMessage, new JsonSerializerOptions { PropertyNameCaseInsensitive = true });
                return Ok(result);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "AI yanıtı JSON olarak ayrıştırılamadı.", details = ex.Message, rawResponse = responseJson });
            }
        }

        [Authorize(Roles = "Admin")]
        [HttpPost("dashboard-analysis")]
        public async Task<IActionResult> GetDashboardAnalysis()
        {
            var apiKey = _configuration["OpenAI:ApiKey"];
            if (string.IsNullOrEmpty(apiKey))
                return StatusCode(500, new { message = "API anahtarı yapılandırılmamış." });

            var paidOrders = await _context.Orders.Where(o => o.Status == "Paid").ToListAsync();
            var totalRevenue = paidOrders.Sum(o => o.FinalTotal > 0 ? o.FinalTotal : o.TotalPrice);
            var totalOrders = paidOrders.Count;

            var totalItemsSold = await (from oi in _context.OrderItems
                                        join o in _context.Orders on oi.OrderId equals o.Id
                                        where o.Status == "Paid"
                                        select oi.Quantity).SumAsync();

            var productStats = await (from oi in _context.OrderItems
                                      join o in _context.Orders on oi.OrderId equals o.Id
                                      join p in _context.Products on oi.ProductId equals p.Id
                                      where o.Status == "Paid"
                                      group oi by new { oi.ProductId, p.Title } into g
                                      select new
                                      {
                                          ProductId = g.Key.ProductId,
                                          Title = g.Key.Title,
                                          TotalSold = g.Sum(x => x.Quantity),
                                          Revenue = g.Sum(x => x.Quantity * x.Price)
                                      })
                                      .OrderByDescending(p => p.TotalSold)
                                      .ToListAsync();

            var statsSummary = $"Toplam Ciro: {totalRevenue:N2} TL\n" +
                               $"Toplam Sipariş: {totalOrders}\n" +
                               $"Satılan Toplam Ürün Adedi: {totalItemsSold}\n\n" +
                               "Ürün Bazlı Satış Analizi:\n";

            foreach (var p in productStats)
            {
                statsSummary += $"- {p.Title}: {p.TotalSold} adet satıldı, Elde Edilen Gelir: {p.Revenue:N2} TL\n";
            }

            var systemPrompt = @"Sen DevSoft e-ticaret platformunun akıllı finans analistisin. 
Sana mağazanın güncel satış analitiği verileri verilecek.
Bu verilere bakarak yöneticiler (admin) için kısa, profesyonel, çarpıcı ve aksiyon alınabilir bir satış stratejisi raporu oluştur.
Raporu 3-4 maddelik çok net yönetici özeti şeklinde yaz. 
Bulgularını sunarken verilerdeki ilişkileri (örn. sipariş başına satılan ürün adedi, en çok satan lokomotif ürün, gelirin dağılımı vb.) yorumla ve akılcı iyileştirme tavsiyeleri sun.
Markdown formatında, emoji kullanarak son derece premium ve profesyonel bir üslup kullan.";

            var client = _httpClientFactory.CreateClient();
            client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", apiKey);
            client.DefaultRequestHeaders.Add("HTTP-Referer", "http://localhost:5173");

            var openAiRequest = new
            {
                model = "openai/gpt-3.5-turbo",
                messages = new[]
                {
                    new { role = "system", content = systemPrompt },
                    new { role = "user", content = statsSummary }
                },
                temperature = 0.7
            };

            var content = new StringContent(JsonSerializer.Serialize(openAiRequest), Encoding.UTF8, "application/json");
            var url = apiKey.StartsWith("sk-or") ? "https://openrouter.ai/api/v1/chat/completions" : "https://api.openai.com/v1/chat/completions";

            if (!apiKey.StartsWith("sk-or"))
            {
                openAiRequest = new
                {
                    model = "gpt-3.5-turbo",
                    messages = new[]
                    {
                        new { role = "system", content = systemPrompt },
                        new { role = "user", content = statsSummary }
                    },
                    temperature = 0.7
                };
                content = new StringContent(JsonSerializer.Serialize(openAiRequest), Encoding.UTF8, "application/json");
            }

            var response = await client.PostAsync(url, content);

            if (!response.IsSuccessStatusCode)
            {
                var errResponse = await response.Content.ReadAsStringAsync();
                return StatusCode((int)response.StatusCode, new { message = "AI servisine bağlanılamadı.", details = errResponse });
            }

            var responseJson = await response.Content.ReadAsStringAsync();
            var openAiResponse = JsonSerializer.Deserialize<JsonElement>(responseJson);

            try
            {
                var responseMessage = openAiResponse
                    .GetProperty("choices")[0]
                    .GetProperty("message")
                    .GetProperty("content")
                    .GetString();

                if (responseMessage == null)
                {
                    return StatusCode(500, new { message = "AI servisinden geçersiz yanıt geldi." });
                }

                return Ok(new { report = responseMessage.Trim() });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "AI yanıtı işlenemedi.", details = ex.Message, rawResponse = responseJson });
            }
        }

        private int GetCurrentUserId()
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
            if (userIdClaim == null) throw new UnauthorizedAccessException();
            return int.Parse(userIdClaim.Value);
        }

        [Authorize]
        [HttpPost("cart-recommendation")]
        public async Task<IActionResult> GetCartRecommendation()
        {
            try
            {
                var userId = GetCurrentUserId();
                var cartItems = await _context.CartItems
                    .Where(c => c.UserId == userId)
                    .Include(c => c.Product)
                    .ToListAsync();

                if (cartItems.Count == 0)
                {
                    return Ok(new { recommendedProduct = (object?)null, recommendationMessage = "" });
                }

                var cartProductIds = cartItems.Select(ci => ci.ProductId).ToList();
                var availableProducts = await _context.Products
                    .Where(p => !cartProductIds.Contains(p.Id))
                    .Include(p => p.Media)
                    .ToListAsync();

                if (availableProducts.Count == 0)
                {
                    return Ok(new { recommendedProduct = (object?)null, recommendationMessage = "" });
                }

                var apiKey = _configuration["OpenAI:ApiKey"];
                if (string.IsNullOrEmpty(apiKey))
                {
                    var fallbackProduct = availableProducts.First();
                    return Ok(new 
                    { 
                        recommendedProduct = fallbackProduct, 
                        recommendationMessage = $"Sepetinizi inceledim. Bu ürünlerle harika çalışacak '{fallbackProduct.Title}' ürününü de eklemek ister misiniz?" 
                    });
                }

                var client = _httpClientFactory.CreateClient();
                client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", apiKey);
                client.DefaultRequestHeaders.Add("HTTP-Referer", "http://localhost:5173");

                var systemPrompt = @"Sen DevSoft yazılım mağazasının akıllı satış mimarısın (AI Bundle Architect).
Kullanıcının sepetindeki ürünleri analiz ederek, katalogdaki diğer aday ürünler arasından sepetindekilerle en uyumlu çalışacak, satın almasını en çok isteyeceği TEK BİR ürünü seçeceksin.
Seçtiğin ürün için kullanıcının sepetindeki ürünleri anlamsal/teknik olarak ilişkilendiren, son derece ikna edici, profesyonel, samimi ve teknik olarak tutarlı bir Türkçe satış/tavsiye mesajı yazacaksın.
Mesajında klasik ""bunu alanlar bunu da aldı"" veya genellemeci ifadeler KULLANMA. Sepetteki ürünlerin amacını anladığını gösteren akıllı ve bağlamsal bir öneri yap.

SADECE JSON formatında bir yanıt ver ve Markdown backtickleri KULLANMA.
Örnek Yanıt:
{
    ""recommendedProductId"": 3,
    ""recommendationMessage"": ""Kurmak istediğin veri tabanı mimarisini inceledim. Bu görselleştirici ile tam uyumlu çalışacak ve sorgu performansını %40 artıracak 'Query Optimizer' ürününü de sepetine eklemek ister misin?""
}";

                var cartSummary = string.Join("\n", cartItems.Select(ci => $"- ID: {ci.Product!.Id}, Başlık: {ci.Product!.Title}, Açıklama: {ci.Product!.Description}, Etiketler: {string.Join(", ", ci.Product!.Tags)}"));
                var candidatesSummary = string.Join("\n", availableProducts.Select(p => $"- ID: {p.Id}, Başlık: {p.Title}, Açıklama: {p.Description}, Etiketler: {string.Join(", ", p.Tags)}"));

                var userContent = $"[Kullanıcının Sepetindekiler]\n{cartSummary}\n\n[Tavsiye Edilebilecek Aday Ürünler]\n{candidatesSummary}";

                var openAiRequest = new
                {
                    model = "openai/gpt-3.5-turbo",
                    messages = new[]
                    {
                        new { role = "system", content = systemPrompt },
                        new { role = "user", content = userContent }
                    },
                    temperature = 0.7
                };

                var content = new StringContent(JsonSerializer.Serialize(openAiRequest), Encoding.UTF8, "application/json");
                var url = apiKey.StartsWith("sk-or") ? "https://openrouter.ai/api/v1/chat/completions" : "https://openrouter.ai/api/v1/chat/completions"; // Fallback directly to OpenRouter

                if (!apiKey.StartsWith("sk-or"))
                {
                    openAiRequest = new
                    {
                        model = "gpt-3.5-turbo",
                        messages = new[]
                        {
                            new { role = "system", content = systemPrompt },
                            new { role = "user", content = userContent }
                        },
                        temperature = 0.7
                    };
                    content = new StringContent(JsonSerializer.Serialize(openAiRequest), Encoding.UTF8, "application/json");
                    url = "https://api.openai.com/v1/chat/completions";
                }

                var response = await client.PostAsync(url, content);
                if (!response.IsSuccessStatusCode)
                {
                    var fallbackProduct = availableProducts.First();
                    return Ok(new 
                    { 
                        recommendedProduct = fallbackProduct, 
                        recommendationMessage = $"Sepetinizi inceledim. Bu ürünlerle harika çalışacak '{fallbackProduct.Title}' ürününü de eklemek ister misiniz?" 
                    });
                }

                var responseJson = await response.Content.ReadAsStringAsync();
                var openAiResponse = JsonSerializer.Deserialize<JsonElement>(responseJson);

                var responseMessage = openAiResponse
                    .GetProperty("choices")[0]
                    .GetProperty("message")
                    .GetProperty("content")
                    .GetString();

                if (responseMessage == null)
                {
                    throw new Exception("AI returned empty content.");
                }

                if (responseMessage.StartsWith("```json"))
                {
                    responseMessage = responseMessage.Substring(7);
                }
                if (responseMessage.EndsWith("```"))
                {
                    responseMessage = responseMessage.Substring(0, responseMessage.Length - 3);
                }
                responseMessage = responseMessage.Trim();

                var aiResult = JsonSerializer.Deserialize<JsonElement>(responseMessage);
                var recommendedId = aiResult.GetProperty("recommendedProductId").GetInt32();
                var recommendationText = aiResult.GetProperty("recommendationMessage").GetString();

                var recommendedProduct = availableProducts.FirstOrDefault(p => p.Id == recommendedId);
                if (recommendedProduct == null)
                {
                    recommendedProduct = availableProducts.First();
                    recommendationText = $"Sepetinizi inceledim. Bu ürünlerle harika çalışacak '{recommendedProduct.Title}' ürününü de eklemek ister misiniz?";
                }

                return Ok(new
                {
                    recommendedProduct = recommendedProduct,
                    recommendationMessage = recommendationText
                });
            }
            catch (UnauthorizedAccessException)
            {
                return Unauthorized();
            }
            catch (Exception)
            {
                var defaultProduct = await _context.Products.Include(p => p.Media).FirstOrDefaultAsync();
                return Ok(new
                {
                    recommendedProduct = defaultProduct,
                    recommendationMessage = defaultProduct != null 
                        ? $"Sepetinizi inceledim. Bu ürünlerle harika çalışacak '{defaultProduct.Title}' ürününü de sepetinize eklemek ister misiniz?" 
                        : ""
                });
            }
        }
    }

    public class AiGenerateRequest
    {
        public string Title { get; set; } = string.Empty;
    }

    public class AiGenerateResponse
    {
        public string Description { get; set; } = string.Empty;
        public decimal Price { get; set; }
        public string Category { get; set; } = string.Empty;
        public List<string> Tags { get; set; } = new List<string>();
        public List<string> SupportedFeatures { get; set; } = new List<string>();
        public List<string> UnsupportedFeatures { get; set; } = new List<string>();
    }
}
