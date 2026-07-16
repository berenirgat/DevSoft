import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { apiFetch } from '../utils/api';
import { UserPlus, Key, Mail, User as UserIcon, AlertCircle, CheckCircle2 } from 'lucide-react';

export const Register: React.FC = () => {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const response = await apiFetch('/auth/register', {
        method: 'POST',
        body: JSON.stringify({ name, email, password }),
      });
      setSuccess(response.message || 'Kayıt başarılı! Giriş sayfasına yönlendiriliyorsunuz...');
      setTimeout(() => {
        navigate('/login');
      }, 2000);
    } catch (err: any) {
      setError(err.message || 'Kayıt işlemi başarısız.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12 bg-gradient-to-b from-neutral-950 to-neutral-900">
      <div className="glass p-8 md:p-10 rounded-2xl w-full max-w-md shadow-2xl relative border border-white/5">
        
        {/* Glow effect background */}
        <div className="absolute -top-10 -right-10 w-40 h-40 bg-cyan-600/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-teal-600/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="flex flex-col items-center mb-8">
          <div className="p-3 bg-cyan-500/10 border border-cyan-500/20 rounded-2xl text-cyan-400 mb-3 shadow-inner">
            <UserPlus className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-neutral-100">Kayıt Ol</h2>
          <p className="text-neutral-400 text-sm mt-1">Hemen hesap oluşturup alışverişe başlayın</p>
        </div>

        {error && (
          <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 p-4 rounded-xl flex items-start gap-3 text-sm mb-6">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="flex flex-col gap-3 mb-6">
            <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 p-4 rounded-xl flex items-start gap-3 text-sm">
              <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
              <span>{success}</span>
            </div>
            <div className="bg-amber-500/10 border border-amber-500/20 text-amber-300 p-3.5 rounded-xl text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5 text-amber-400" />
              <span>
                Hoş geldiniz e-postanız gönderildi! Gelen kutunuzda yoksa lütfen <strong>Spam (Gereksiz E-posta)</strong> klasörünüzü kontrol edin.
              </span>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <label className="text-sm font-semibold text-neutral-300">Ad Soyad</label>
            <div className="relative">
              <UserIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="John Doe"
                className="w-full bg-neutral-900 border border-white/5 focus:border-cyan-500/60 rounded-xl py-3 pl-11 pr-4 text-neutral-100 focus:outline-none focus:ring-1 focus:ring-cyan-500/20 transition-all placeholder:text-neutral-600"
              />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-sm font-semibold text-neutral-300">E-Posta Adresi</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="ornek@eposta.com"
                className="w-full bg-neutral-900 border border-white/5 focus:border-cyan-500/60 rounded-xl py-3 pl-11 pr-4 text-neutral-100 focus:outline-none focus:ring-1 focus:ring-cyan-500/20 transition-all placeholder:text-neutral-600"
              />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-sm font-semibold text-neutral-300">Şifre</label>
            <div className="relative">
              <Key className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-neutral-900 border border-white/5 focus:border-cyan-500/60 rounded-xl py-3 pl-11 pr-4 text-neutral-100 focus:outline-none focus:ring-1 focus:ring-cyan-500/20 transition-all placeholder:text-neutral-600"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="bg-cyan-600 hover:bg-cyan-700 disabled:bg-cyan-800/50 text-white font-semibold py-3.5 px-4 rounded-xl transition-all shadow-lg shadow-cyan-600/10 hover:shadow-cyan-600/20 cursor-pointer flex items-center justify-center gap-2 mt-2"
          >
            {loading ? (
              <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-white"></div>
            ) : (
              'Kayıt Ol'
            )}
          </button>
        </form>

        <div className="mt-8 text-center text-sm text-neutral-400">
          Zaten hesabınız var mı?{' '}
          <Link to="/login" className="text-cyan-400 hover:text-cyan-300 font-semibold transition-colors">
            Giriş Yapın
          </Link>
        </div>
      </div>
    </div>
  );
};
