import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiFetch } from '../utils/api';
import { Mail, ArrowLeft, CheckCircle, AlertCircle } from 'lucide-react';

export const ForgotPassword: React.FC = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    setError('');

    try {
      const response = await apiFetch('/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email }),
      });
      setMessage(response?.message || 'Şifre sıfırlama bağlantısı e-posta adresinize gönderildi.');
    } catch (err: any) {
      setError(err.message || 'Bir hata oluştu. Lütfen tekrar deneyin.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12 bg-gradient-to-b from-neutral-950 to-neutral-900">
      <div className="glass p-8 md:p-10 rounded-3xl w-full max-w-md shadow-2xl relative border border-white/5">
        
        {/* Glow effect background */}
        <div className="absolute -top-10 -left-10 w-40 h-40 bg-cyan-600/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-teal-600/5 rounded-full blur-3xl pointer-events-none"></div>

        <button 
          onClick={() => navigate('/login')} 
          className="inline-flex items-center gap-1.5 text-xs text-neutral-400 hover:text-cyan-400 transition-colors mb-6 bg-transparent border-0 cursor-pointer p-0 font-semibold"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Giriş Sayfasına Dön
        </button>

        <div className="flex flex-col items-center mb-6">
          <div className="p-3 bg-cyan-500/10 border border-cyan-500/20 rounded-2xl text-cyan-400 mb-3 shadow-inner">
            <Mail className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-black tracking-tight text-neutral-100">Şifremi Unuttum</h2>
          <p className="text-neutral-400 text-xs text-center mt-1.5 leading-relaxed">
            Hesabınızın e-posta adresini girin. Size şifrenizi sıfırlayabileceğiniz güvenli bir bağlantı göndereceğiz.
          </p>
        </div>

        {error && (
          <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 p-4 rounded-xl flex items-start gap-3 text-xs mb-6">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {message ? (
          <div className="flex flex-col items-center gap-4 py-4 text-center">
            <div className="bg-emerald-500/10 border border-emerald-500/25 p-3.5 rounded-full text-emerald-400">
              <CheckCircle className="w-10 h-10" />
            </div>
            <p className="text-sm text-neutral-300 leading-relaxed max-w-[280px]">
              {message}
            </p>
            <div className="bg-amber-500/10 border border-amber-500/20 text-amber-300 p-3.5 rounded-xl text-xs max-w-[320px] text-left mt-2 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5 text-amber-400" />
              <span>
                <strong>Önemli:</strong> E-posta gelen kutunuzda görünmüyorsa lütfen <strong>Spam (Gereksiz E-posta)</strong> klasörünüzü veya <strong>Tanıtımlar</strong> sekmesini kontrol edin.
              </span>
            </div>
            <Link 
              to="/login" 
              className="mt-4 bg-neutral-900 border border-white/10 hover:border-cyan-500/30 text-neutral-300 hover:text-white text-xs font-bold py-2.5 px-6 rounded-xl transition-colors"
            >
              Giriş Yap
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <div className="flex flex-col gap-2">
              <label className="text-xs font-bold uppercase tracking-wider text-neutral-400">E-Posta Adresi</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="ornek@eposta.com"
                  className="w-full bg-neutral-900 border border-white/5 focus:border-cyan-500/60 rounded-xl py-3 pl-11 pr-4 text-sm text-neutral-100 focus:outline-none focus:ring-1 focus:ring-cyan-500/20 transition-all placeholder:text-neutral-700"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-cyan-600 hover:bg-cyan-700 disabled:bg-cyan-800/50 text-white font-bold py-3.5 rounded-xl transition-all shadow-lg shadow-cyan-600/10 hover:shadow-cyan-600/20 cursor-pointer flex items-center justify-center gap-2 mt-2"
            >
              {loading ? (
                <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-white"></div>
              ) : (
                'Şifre Sıfırlama Linki Gönder'
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
