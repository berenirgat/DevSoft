import React from 'react';
import { ArrowLeft, Shield, Zap, Sparkles, Code, Users } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const About: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="bg-neutral-950 text-neutral-100 min-h-screen py-16 px-6 md:px-12">
      <div className="max-w-5xl mx-auto">
        
        {/* Back Link */}
        <button 
          onClick={() => navigate(-1)} 
          className="inline-flex items-center gap-2 text-sm text-neutral-400 hover:text-cyan-400 transition-colors mb-8 group bg-transparent border-0 cursor-pointer p-0"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          Geri Dön
        </button>

        {/* Header Section */}
        <div className="text-center mb-16">
          <span className="text-xs font-bold text-cyan-400 uppercase tracking-widest bg-cyan-500/10 px-3 py-1 rounded-full border border-cyan-500/20">
            Biz Kimiz?
          </span>
          <h1 className="text-4xl md:text-5xl font-black mt-4 bg-clip-text text-transparent bg-gradient-to-r from-white via-neutral-100 to-cyan-400">
            DEVSOFT HİKAYESİ
          </h1>
          <p className="text-neutral-400 text-sm md:text-base mt-4 max-w-2xl mx-auto leading-relaxed">
            Geliştiriciler, tasarımcılar ve yazılım profesyonelleri için en modern, performanslı ve premium dijital araçları tek bir çatı altında sunuyoruz.
          </p>
        </div>

        {/* Mission & Vision Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
          <div className="glass border border-white/5 rounded-3xl p-8 relative overflow-hidden group hover:border-cyan-500/20 transition-all duration-300">
            <div className="absolute -right-12 -bottom-12 w-32 h-32 bg-cyan-500/10 rounded-full blur-2xl group-hover:bg-cyan-500/20 transition-all"></div>
            <div className="p-3 bg-cyan-500/10 text-cyan-400 rounded-2xl w-max mb-6 border border-cyan-500/20">
              <Zap className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-bold text-white mb-4">Misyonumuz</h2>
            <p className="text-neutral-400 text-sm leading-relaxed">
              Yazılım ekosistemindeki üretkenliği artırmak amacıyla; güvenilir, lisanslı ve yüksek kaliteli yazılım araçlarını en hızlı teslimat süreçleriyle küresel ölçekte erişilebilir kılmak. Geliştiricilerin sadece kod yazmaya odaklanabilmesi için gerekli altyapıyı sağlamak.
            </p>
          </div>

          <div className="glass border border-white/5 rounded-3xl p-8 relative overflow-hidden group hover:border-teal-500/20 transition-all duration-300">
            <div className="absolute -right-12 -bottom-12 w-32 h-32 bg-teal-500/10 rounded-full blur-2xl group-hover:bg-teal-500/20 transition-all"></div>
            <div className="p-3 bg-teal-500/10 text-teal-400 rounded-2xl w-max mb-6 border border-teal-500/20">
              <Sparkles className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-bold text-white mb-4">Vizyonumuz</h2>
            <p className="text-neutral-400 text-sm leading-relaxed">
              Teknoloji dünyasında ürün geliştiricilerin ilk tercih ettiği global yazılım marketi haline gelmek. Yapay zeka destekli analizlerimiz ve genişleyen ürün yelpazemizle, yenilikçi çözümleri en modern kullanıcı deneyimi ile birleştiren lider platform olmak.
            </p>
          </div>
        </div>

        {/* Why Choose Us Header */}
        <div className="text-center mb-12">
          <h2 className="text-2xl md:text-3xl font-extrabold text-white">Bizi Farklı Kılan Özellikler</h2>
          <p className="text-neutral-500 text-xs md:text-sm mt-2">Neden binlerce geliştirici DevSoft'u tercih ediyor?</p>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="glass border border-white/5 p-6 rounded-2xl flex flex-col gap-4">
            <div className="p-2.5 bg-cyan-500/10 text-cyan-400 rounded-xl w-max border border-cyan-500/10">
              <Code className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-neutral-200 text-sm">Geliştirici Odaklı</h3>
            <p className="text-neutral-400 text-xs leading-relaxed">
              Platformumuzda sadece kodlama, analiz ve tasarım süreçlerinizi hızlandıracak seçkin araçlara yer veriyoruz.
            </p>
          </div>

          <div className="glass border border-white/5 p-6 rounded-2xl flex flex-col gap-4">
            <div className="p-2.5 bg-cyan-500/10 text-cyan-400 rounded-xl w-max border border-cyan-500/10">
              <Zap className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-neutral-200 text-sm">24 Saatte Teslimat</h3>
            <p className="text-neutral-400 text-xs leading-relaxed">
              Satın aldığınız lisans kodları, siparişinizi takip eden 24 saat içerisinde doğrulanarak aktif edilir ve e-posta adresinize ulaştırılır.
            </p>
          </div>

          <div className="glass border border-white/5 p-6 rounded-2xl flex flex-col gap-4">
            <div className="p-2.5 bg-cyan-500/10 text-cyan-400 rounded-xl w-max border border-cyan-500/10">
              <Shield className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-neutral-200 text-sm">Güvenli Altyapı</h3>
            <p className="text-neutral-400 text-xs leading-relaxed">
              Shopier altyapısı ve 3D Secure güvencesiyle kredi kartınızla en güvenli şekilde alışveriş yapabilirsiniz.
            </p>
          </div>

          <div className="glass border border-white/5 p-6 rounded-2xl flex flex-col gap-4">
            <div className="p-2.5 bg-cyan-500/10 text-cyan-400 rounded-xl w-max border border-cyan-500/10">
              <Users className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-neutral-200 text-sm">Destek Garantisi</h3>
            <p className="text-neutral-400 text-xs leading-relaxed">
              Destek ekibimiz tüm soru ve teknik sorunlarınızda en hızlı çözümü üretmek için yanınızda.
            </p>
          </div>
        </div>


      </div>
    </div>
  );
};
