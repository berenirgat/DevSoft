import React, { useState } from 'react';
import { HelpCircle, Mail, MessageSquare, Send, CheckCircle2, ChevronDown, ChevronUp, ArrowLeft, AlertCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { apiFetch } from '../utils/api';

interface FaqItem {
  question: string;
  answer: string;
}

export const Support: React.FC = () => {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const faqs: FaqItem[] = [
    {
      question: "Satın aldığım yazılımı nasıl teslim alabilirim?",
      answer: "Satın alma işleminiz tamamlandıktan sonra; geçmiş siparişleriniz, ödeme tutarlarınız ve sipariş detaylarınız profilinizdeki \"Siparişlerim\" sayfasında görüntülenecektir. Satın aldığınız yazılım ürünleri, bu ürünlere atanan lisans anahtarları, lisansların aktifleşme süreleri ve kalan lisans süreleriniz ise profilinizdeki \"Ürünlerim\" sayfasında yer alacaktır (lisanslarınız satın alımı takip eden 24 saat içerisinde doğrulanıp aktif edilmektedir)."
    },
    {
      question: "Satın aldığım ürünlerde iade veya değişim var mı?",
      answer: "Yazılım ve lisans anahtarı gibi dijital ürünler, tek kullanımlık ve anında aktif edilen gayrimaddi mallar statüsündedir. Bu sebeple, Mesafeli Sözleşmeler Yönetmeliği gereğince satın alınan dijital lisanslarda iade ve iptal seçeneği bulunmamaktadır. Ancak teknik bir sorun yaşamanız durumunda teknik ekibimiz size destek sağlayacaktır."
    },
    {
      question: "Ödeme altyapısı güvenli mi?",
      answer: "Ödeme işlemlerimiz Shopier güvenli ödeme altyapısı üzerinden 3D Secure güvencesiyle yapılmaktadır. Kredi kartı veya banka kartı bilgileriniz hiçbir şekilde bizim sunucularımızda saklanmaz veya işlenmez."
    },
    {
      question: "Sistem gereksinimlerini nereden öğrenebilirim?",
      answer: "Her yazılım ürününün kendine özgü sistem gereksinimleri ürünün detay sayfasındaki açıklama kısmında yer almaktadır. Satın alma işlemi öncesinde bu gereksinimleri kontrol etmeniz önerilir."
    }
  ];

  const handleToggleFaq = (index: number) => {
    setOpenFaqIndex(openFaqIndex === index ? null : index);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !subject || !message) return;
    
    setLoading(true);
    setError('');
    
    try {
      await apiFetch('/support/contact', {
        method: 'POST',
        body: JSON.stringify({ name, email, subject, message }),
      });
      setIsSubmitted(true);
      // Reset form
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
    } catch (err: any) {
      setError(err.message || 'Destek talebi gönderilirken bir hata oluştu. Lütfen tekrar deneyin.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-neutral-950 text-neutral-100 min-h-screen py-16 px-6 md:px-12">
      <div className="max-w-5xl mx-auto">
        {/* Back Link */}
        <button onClick={() => navigate(-1)} className="inline-flex items-center gap-2 text-sm text-neutral-400 hover:text-cyan-400 transition-colors mb-8 group bg-transparent border-0 cursor-pointer p-0">
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          Ana Sayfaya Dön
        </button>

        {/* Title/Header */}
        <div className="text-center mb-16">
          <span className="text-xs font-bold text-cyan-400 uppercase tracking-widest bg-cyan-500/10 px-3 py-1 rounded-full border border-cyan-500/20">Destek Merkezi</span>
          <h1 className="text-4xl md:text-5xl font-black mt-4 bg-clip-text text-transparent bg-gradient-to-r from-white via-neutral-100 to-cyan-400">
            NASIL YARDIMCI OLABİLİRİZ?
          </h1>
          <p className="text-neutral-400 text-sm md:text-base mt-4 max-w-xl mx-auto">
            Sıkça sorulan sorulara göz atabilir ya da doğrudan bizimle iletişime geçmek için aşağıdaki formu doldurabilirsiniz.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* FAQ Accordion - 7 cols */}
          <div className="lg:col-span-7 flex flex-col gap-4">
            <div className="flex items-center gap-2 mb-2">
              <HelpCircle className="w-5 h-5 text-cyan-400" />
              <h2 className="text-xl font-extrabold text-white">Sıkça Sorulan Sorular</h2>
            </div>

            <div className="flex flex-col gap-3">
              {faqs.map((faq, index) => {
                const isOpen = openFaqIndex === index;
                return (
                  <div 
                    key={index} 
                    className="glass border border-white/5 rounded-2xl overflow-hidden transition-all duration-300"
                  >
                    <button
                      onClick={() => handleToggleFaq(index)}
                      className="w-full text-left p-5 flex justify-between items-center gap-4 hover:bg-white/5 transition-colors cursor-pointer"
                    >
                      <span className="font-semibold text-neutral-200 text-sm md:text-base leading-snug">{faq.question}</span>
                      {isOpen ? (
                        <ChevronUp className="w-5 h-5 text-cyan-400 flex-shrink-0" />
                      ) : (
                        <ChevronDown className="w-5 h-5 text-neutral-500 flex-shrink-0" />
                      )}
                    </button>
                    {isOpen && (
                      <div className="p-5 pt-0 text-neutral-400 text-sm border-t border-white/5 leading-relaxed bg-neutral-900/30">
                        {faq.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Quick Contact Info */}
            <div className="glass border border-white/5 rounded-2xl p-6 mt-4 flex flex-col gap-4">
              <h3 className="font-bold text-white text-sm uppercase tracking-wider">İletişim Bilgileri</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-neutral-400">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-cyan-500/10 rounded-lg text-cyan-400 border border-cyan-500/10">
                    <Mail className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-neutral-500">Destek E-posta</p>
                    <p className="font-semibold text-neutral-300">devsoft.supportteam@gmail.com</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-cyan-500/10 rounded-lg text-cyan-400 border border-cyan-500/10">
                    <MessageSquare className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-neutral-500">Çalışma Saatleri</p>
                    <p className="font-semibold text-neutral-300">Pzt - Cmt | 09:00 - 18:00</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Contact Form - 5 cols */}
          <div className="lg:col-span-5">
            <div className="glass border border-white/5 rounded-3xl p-6 md:p-8 relative overflow-hidden shadow-xl">
              
              {!isSubmitted ? (
                <>
                  <div className="flex items-center gap-2 mb-6">
                    <Send className="w-5 h-5 text-cyan-400" />
                    <h2 className="text-xl font-extrabold text-white">Bize Ulaşın</h2>
                  </div>

                  {error && (
                    <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 p-4 rounded-xl flex items-start gap-3 text-xs mb-4">
                      <AlertCircle className="w-5 h-5 flex-shrink-0" />
                      <span>{error}</span>
                    </div>
                  )}

                  <form onSubmit={handleFormSubmit} className="flex flex-col gap-4">
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">Adınız Soyadınız</label>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="John Doe"
                        className="bg-neutral-900 border border-white/5 focus:border-cyan-500/50 rounded-xl py-2.5 px-4 text-sm text-neutral-100 focus:outline-none placeholder:text-neutral-700"
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">E-posta Adresiniz</label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="john@example.com"
                        className="bg-neutral-900 border border-white/5 focus:border-cyan-500/50 rounded-xl py-2.5 px-4 text-sm text-neutral-100 focus:outline-none placeholder:text-neutral-700"
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">Konu</label>
                      <input
                        type="text"
                        required
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                        placeholder="Lisans Sorunu / Satış Öncesi Destek"
                        className="bg-neutral-900 border border-white/5 focus:border-cyan-500/50 rounded-xl py-2.5 px-4 text-sm text-neutral-100 focus:outline-none placeholder:text-neutral-700"
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">Mesajınız</label>
                      <textarea
                        rows={4}
                        required
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Mesajınızı buraya yazın..."
                        className="bg-neutral-900 border border-white/5 focus:border-cyan-500/50 rounded-xl py-2.5 px-4 text-sm text-neutral-100 focus:outline-none placeholder:text-neutral-700 resize-none"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full bg-cyan-600 hover:bg-cyan-700 disabled:bg-cyan-800/50 text-white font-bold py-3 rounded-xl transition-all shadow-lg shadow-cyan-600/10 hover:shadow-cyan-600/20 cursor-pointer flex items-center justify-center gap-2 mt-2"
                    >
                      {loading ? (
                        <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-white"></div>
                      ) : (
                        <>
                          <Send className="w-4 h-4" /> Gönder
                        </>
                      )}
                    </button>
                  </form>
                </>
              ) : (
                <div className="flex flex-col items-center justify-center py-10 text-center gap-5">
                  <div className="bg-emerald-500/10 border border-emerald-500/25 p-4 rounded-full text-emerald-400">
                    <CheckCircle2 className="w-12 h-12" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-white mb-2">Mesajınız Alındı!</h3>
                    <p className="text-neutral-400 text-xs leading-relaxed max-w-[280px]">
                      Destek ekibimiz mesajınızı inceleyerek en kısa sürede (genellikle 24 saat içinde) size geri dönüş sağlayacaktır.
                    </p>
                  </div>
                  <button
                    onClick={() => setIsSubmitted(false)}
                    className="bg-neutral-900 border border-white/10 hover:border-cyan-500/30 text-neutral-300 hover:text-white text-xs font-bold py-2.5 px-6 rounded-xl transition-colors cursor-pointer"
                  >
                    Yeni Mesaj Gönder
                  </button>
                </div>
              )}

            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
