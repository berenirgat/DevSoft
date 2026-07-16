import React from 'react';
import { Eye, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const PrivacyPolicy: React.FC = () => {
  const navigate = useNavigate();
  return (
    <div className="bg-neutral-950 text-neutral-100 min-h-screen py-16 px-6 md:px-12">
      <div className="max-w-4xl mx-auto">
        {/* Back Link */}
        <button onClick={() => navigate(-1)} className="inline-flex items-center gap-2 text-sm text-neutral-400 hover:text-cyan-400 transition-colors mb-8 group bg-transparent border-0 cursor-pointer p-0">
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          Ana Sayfaya Dön
        </button>

        {/* Hero Section */}
        <div className="glass rounded-3xl border border-white/5 p-8 md:p-12 shadow-2xl mb-10 flex flex-col items-center text-center relative overflow-hidden">
          <div className="absolute -right-20 -top-20 w-80 h-80 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none"></div>
          <div className="absolute -left-20 -bottom-20 w-80 h-80 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none"></div>

          <div className="bg-cyan-600/10 border border-cyan-500/25 p-4 rounded-2xl mb-6 shadow-inner">
            <Eye className="w-12 h-12 text-cyan-400 animate-pulse" />
          </div>
          <h1 className="text-3xl md:text-4xl font-black bg-clip-text text-transparent bg-gradient-to-r from-white via-neutral-100 to-cyan-400">
            GİZLİLİK POLİTİKASI
          </h1>
          <p className="text-neutral-400 text-sm md:text-base mt-3 max-w-xl">
            Verilerinizin gizliliği ve güvenliği bizim için en yüksek önceliktir. Hangi verileri topladığımızı ve nasıl koruduğumuzu şeffaflıkla paylaşıyoruz.
          </p>
        </div>

        {/* Content Section */}
        <div className="glass rounded-3xl border border-white/5 p-8 md:p-10 shadow-xl flex flex-col gap-8 text-neutral-300 text-sm md:text-base leading-relaxed">
          <div>
            <h2 className="text-lg md:text-xl font-bold text-white mb-3 flex items-center gap-2 border-b border-white/5 pb-2">
              <span className="text-cyan-400">1.</span> TOPLANAN VERİLER
            </h2>
            <p className="mb-2">
              Mağazamıza üye olurken veya alışveriş yaparken aşağıdaki verilerinizi topluyoruz:
            </p>
            <ul className="list-disc pl-5 flex flex-col gap-1.5 mt-2">
              <li><strong>Kimlik Bilgileri:</strong> İsim, soyisim.</li>
              <li><strong>İletişim Bilgileri:</strong> E-posta adresi.</li>
              <li><strong>Alışveriş Bilgileri:</strong> Sipariş geçmişiniz ve sepet içeriğiniz.</li>
              <li><strong>Teknik Veriler:</strong> IP adresiniz, tarayıcı türünüz ve oturum çerezleri.</li>
            </ul>
          </div>

          <div>
            <h2 className="text-lg md:text-xl font-bold text-white mb-3 flex items-center gap-2 border-b border-white/5 pb-2">
              <span className="text-cyan-400">2.</span> VERİLERİN KULLANIM AMACI
            </h2>
            <p className="mb-2">Toplanan kişisel verileriniz aşağıdaki amaçlarla işlenmektedir:</p>
            <ul className="list-disc pl-5 flex flex-col gap-1.5 mt-2">
              <li>Hesabınızın oluşturulması ve kimlik doğrulaması.</li>
              <li>Satın aldığınız lisansların ve yazılımların tarafınıza ulaştırılması.</li>
              <li>Shopier ödeme akışının yönetimi ve sipariş durumu güncellemeleri.</li>
              <li>Müşteri destek taleplerinizin yanıtlanması ve çözüme kavuşturulması.</li>
              <li>Yasal yükümlülüklerin yerine getirilmesi.</li>
            </ul>
          </div>

          <div>
            <h2 className="text-lg md:text-xl font-bold text-white mb-3 flex items-center gap-2 border-b border-white/5 pb-2">
              <span className="text-cyan-400">3.</span> VERİ GÜVENLİĞİ
            </h2>
            <p>
              Tüm hassas verileriniz (örn. şifreleriniz) veri tabanımızda güvenli bir şekilde <strong>BCrypt</strong> algoritması ile şifrelenmiş (hash) olarak saklanır. Giriş işlemleriniz ve siparişleriniz JWT (JSON Web Token) standardı kullanılarak yetkilendirilmektedir. Ödeme sayfasında girilen kart verileri hiçbir şekilde kaydedilmemekte veya sunucularımızda barındırılmamaktadır.
            </p>
          </div>

          <div>
            <h2 className="text-lg md:text-xl font-bold text-white mb-3 flex items-center gap-2 border-b border-white/5 pb-2">
              <span className="text-cyan-400">4.</span> ÇEREZLER (COOKIES)
            </h2>
            <p>
              İnternet sitemiz, kullanıcı oturumunu aktif tutabilmek ve alışveriş sepeti gibi özellikleri yönetebilmek amacıyla geçici oturum çerezleri (local storage / session storage) kullanmaktadır. Bu çerezler tarayıcınızı kapattığınızda veya çıkış yaptığınızda geçersiz hale gelir.
            </p>
          </div>

          <div>
            <h2 className="text-lg md:text-xl font-bold text-white mb-3 flex items-center gap-2 border-b border-white/5 pb-2">
              <span className="text-cyan-400">5.</span> KULLANICI HAKLARI (KVKK)
            </h2>
            <p className="mb-2">
              6698 sayılı Kişisel Verilerin Korunması Kanunu (KVKK) kapsamında, kişisel verilerinizin işlenip işlenmediğini öğrenme, işlenmişse bilgi talep etme ve verilerinizin silinmesini isteme hakkına sahipsiniz.
            </p>
            <p>
              Kişisel verilerinizle ilgili her türlü talebinizi Destek sayfamızdaki formu doldurarak veya doğrudan satıcı e-posta adresi üzerinden bizlere iletebilirsiniz.
            </p>
          </div>

          <div className="text-xs text-neutral-500 text-center border-t border-white/5 pt-6 mt-4">
            Son Güncelleme: 15 Haziran 2026. DevSoft Yazılım Mağazası.
          </div>
        </div>
      </div>
    </div>
  );
};
