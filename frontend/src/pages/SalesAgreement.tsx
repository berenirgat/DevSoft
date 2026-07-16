import React from 'react';
import { ShieldCheck, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const SalesAgreement: React.FC = () => {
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
            <ShieldCheck className="w-12 h-12 text-cyan-400 animate-pulse" />
          </div>
          <h1 className="text-3xl md:text-4xl font-black bg-clip-text text-transparent bg-gradient-to-r from-white via-neutral-100 to-cyan-400">
            MESAFELİ SATIŞ SÖZLEŞMESİ
          </h1>
          <p className="text-neutral-400 text-sm md:text-base mt-3 max-w-xl">
            DevSoft Yazılım Mağazası üzerinden gerçekleştireceğiniz tüm alışverişleriniz bu sözleşme hükümlerine tabidir.
          </p>
        </div>

        {/* Content Section */}
        <div className="glass rounded-3xl border border-white/5 p-8 md:p-10 shadow-xl flex flex-col gap-8 text-neutral-300 text-sm md:text-base leading-relaxed">
          <div>
            <h2 className="text-lg md:text-xl font-bold text-white mb-3 flex items-center gap-2 border-b border-white/5 pb-2">
              <span className="text-cyan-400">1.</span> TARAFLAR
            </h2>
            <p className="mb-2">
              <strong>SATICI:</strong> DevSoft Yazılım Mağazası (Bundan sonra "Satıcı" olarak anılacaktır.)
            </p>
            <p>
              <strong>ALICI:</strong> Satıcıya ait internet sitesi üzerinden ürün satın alan gerçek veya tüzel kişi (Bundan sonra "Alıcı" olarak anılacaktır.)
            </p>
          </div>

          <div>
            <h2 className="text-lg md:text-xl font-bold text-white mb-3 flex items-center gap-2 border-b border-white/5 pb-2">
              <span className="text-cyan-400">2.</span> SÖZLEŞMENİN KONUSU
            </h2>
            <p>
              İşbu Sözleşme'nin konusu, Alıcı'nın Satıcı'ya ait internet sitesi üzerinden elektronik ortamda siparişini verdiği yazılım ürünlerinin satışı, teslimi ve cayma hakkı ile ilgili olarak 6502 sayılı Tüketicinin Korunması Hakkında Kanun ve Mesafeli Sözleşmeler Yönetmeliği hükümleri gereğince tarafların hak ve yükümlülüklerinin saptanmasıdır.
            </p>
          </div>

          <div>
            <h2 className="text-lg md:text-xl font-bold text-white mb-3 flex items-center gap-2 border-b border-white/5 pb-2">
              <span className="text-cyan-400">3.</span> ÜRÜN BİLGİLERİ VE TESLİMAT
            </h2>
            <p className="mb-3">
              Satışa konu yazılım ürünleri tamamen dijital formatta olup, teslimat fiziksel kargo gerektirmeksizin elektronik ortamda (e-posta adresi, indirme linki veya aktivasyon anahtarı vasıtasıyla) sipariş onayını takip eden 24 saat içerisinde gerçekleştirilir.
            </p>
            <p>
              Alıcı, satın aldığı yazılım ürünlerini kullanabilmek için gerekli sistem gereksinimlerini sağlamakla yükümlüdür. Uyumsuzluk durumlarından Satıcı sorumlu tutulamaz.
            </p>
          </div>

          <div>
            <h2 className="text-lg md:text-xl font-bold text-white mb-3 flex items-center gap-2 border-b border-white/5 pb-2">
              <span className="text-cyan-400">4.</span> CAYMA HAKKI VE İADE KOŞULLARI
            </h2>
            <p className="mb-3">
              <strong>Önemli Bilgilendirme:</strong> Mesafeli Sözleşmeler Yönetmeliği'nin 15. maddesinin (ğ) bendi uyarınca, "Elektronik ortamda anında ifa edilen hizmetler veya tüketiciye anında teslim edilen gayrimaddi mallara ilişkin sözleşmeler" cayma hakkının istisnaları kapsamındadır.
            </p>
            <p>
              Bu nedenle, Alıcı'ya elektronik ortamda teslim edilen lisans anahtarı, dijital yazılım veya aktivasyon kodları gibi dijital içerikli ürünlerin teslimatı gerçekleştikten sonra <strong>cayma hakkı kullanılamaz ve ücret iadesi yapılamaz.</strong>
            </p>
          </div>

          <div>
            <h2 className="text-lg md:text-xl font-bold text-white mb-3 flex items-center gap-2 border-b border-white/5 pb-2">
              <span className="text-cyan-400">5.</span> GENEL HÜKÜMLER
            </h2>
            <ul className="list-disc pl-5 flex flex-col gap-2">
              <li>Alıcı, site üzerinde yer alan ürünlerin temel nitelikleri, satış fiyatı ve ödeme şekline ilişkin ön bilgilendirme formunu okuyup onayladığını beyan eder.</li>
              <li>Satıcı, yazılım ürünlerinin teknik olarak vaat edilen işlevleri yerine getirmesinden sorumludur.</li>
              <li>Lisansların kopyalanması, dağıtılması veya tersine mühendislik işlemlerine tabi tutulması kesinlikle yasaktır ve yasal işlem başlatılmasına sebebiyet verir.</li>
            </ul>
          </div>

          <div>
            <h2 className="text-lg md:text-xl font-bold text-white mb-3 flex items-center gap-2 border-b border-white/5 pb-2">
              <span className="text-cyan-400">6.</span> YETKİLİ MAHKEME
            </h2>
            <p>
              İşbu sözleşmenin uygulanmasından doğacak uyuşmazlıklarda, Gümrük ve Ticaret Bakanlığı'nca ilan edilen değere kadar Alıcı'nın yerleşim yerindeki Tüketici Hakem Heyetleri veya Tüketici Mahkemeleri yetkilidir.
            </p>
          </div>

          <div className="text-xs text-neutral-500 text-center border-t border-white/5 pt-6 mt-4">
            Son Güncelleme: 15 Haziran 2026. Bu sözleşme elektronik ortamda onaylandığı anda yürürlüğe girer.
          </div>
        </div>
      </div>
    </div>
  );
};
