import React, { useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { apiFetch } from '../utils/api';
import { Key, CheckCircle, AlertCircle, Eye, EyeOff } from 'lucide-react';

export const ResetPassword: React.FC = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';


  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setMessage('');

    if (!token) {
      setError('Geçersiz şifre sıfırlama bağlantısı. Lütfen e-postanızdaki bağlantıyı kontrol edin.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Şifreler uyuşmuyor.');
      return;
    }

    setLoading(true);
    try {
      const response = await apiFetch('/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({ token, newPassword }),
      });
      setMessage(response?.message || 'Şifreniz başarıyla güncellendi.');
    } catch (err: any) {
      setError(err.message || 'Şifre sıfırlanırken bir hata oluştu.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12 bg-gradient-to-b from-neutral-950 to-neutral-900">
      <div className="glass p-8 md:p-10 rounded-3xl w-full max-w-md shadow-2xl relative border border-white/5">
        
        {/* Glow effects */}
        <div className="absolute -top-10 -left-10 w-40 h-40 bg-cyan-600/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-teal-600/5 rounded-full blur-3xl pointer-events-none"></div>

        <div className="flex flex-col items-center mb-6">
          <div className="p-3 bg-cyan-500/10 border border-cyan-500/20 rounded-2xl text-cyan-400 mb-3 shadow-inner">
            <Key className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-black tracking-tight text-neutral-100">Yeni Şifre Belirle</h2>
          <p className="text-neutral-400 text-xs text-center mt-1.5 leading-relaxed">
            Hesabınız için yeni bir güvenli şifre belirleyin. Şifreniz en az 8 karakter olmalı, harf ve rakam içermelidir.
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
            <Link 
              to="/login" 
              className="mt-4 bg-cyan-600 hover:bg-cyan-700 text-white text-xs font-bold py-2.5 px-6 rounded-xl transition-colors shadow-lg shadow-cyan-600/15"
            >
              Giriş Yap
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <label className="text-xs font-bold uppercase tracking-wider text-neutral-400">Yeni Şifre</label>
              <div className="relative">
                <Key className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-neutral-900 border border-white/5 focus:border-cyan-500/60 rounded-xl py-3 pl-11 pr-11 text-sm text-neutral-100 focus:outline-none focus:ring-1 focus:ring-cyan-500/20 transition-all placeholder:text-neutral-700"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-neutral-300 bg-transparent border-0 cursor-pointer p-1"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-xs font-bold uppercase tracking-wider text-neutral-400">Şifre Tekrarı</label>
              <div className="relative">
                <Key className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-neutral-900 border border-white/5 focus:border-cyan-500/60 rounded-xl py-3 pl-11 pr-11 text-sm text-neutral-100 focus:outline-none focus:ring-1 focus:ring-cyan-500/20 transition-all placeholder:text-neutral-700"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-cyan-600 hover:bg-cyan-700 disabled:bg-cyan-800/50 text-white font-bold py-3.5 rounded-xl transition-all shadow-lg shadow-cyan-600/10 hover:shadow-cyan-600/20 cursor-pointer flex items-center justify-center gap-2 mt-4"
            >
              {loading ? (
                <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-white"></div>
              ) : (
                'Şifreyi Sıfırla ve Güncelle'
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
