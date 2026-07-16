import React, { useState, useEffect } from 'react';
import { User, Lock, Trash2, Save, AlertTriangle, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../utils/api';

export const Settings: React.FC = () => {
  const { user, refreshUser, logout } = useAuth();
  const navigate = useNavigate();

  // Profile Form State
  const [profileName, setProfileName] = useState(user?.name || '');
  const [profileEmail, setProfileEmail] = useState(user?.email || '');
  const [profileBillingAddress, setProfileBillingAddress] = useState(user?.billingAddress || '');
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileMessage, setProfileMessage] = useState({ type: '', text: '' });

  // Password Form State
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState({ type: '', text: '' });

  // Delete Form State
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);

  useEffect(() => {
    if (user) {
      setProfileName(user.name);
      setProfileEmail(user.email);
      setProfileBillingAddress(user.billingAddress || '');
    }
  }, [user]);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileLoading(true);
    setProfileMessage({ type: '', text: '' });
    try {
      await apiFetch('/users/profile', {
        method: 'PUT',
        body: JSON.stringify({ 
          name: profileName, 
          email: profileEmail,
          billingAddress: profileBillingAddress 
        }),
      });
      setProfileMessage({ type: 'success', text: 'Profiliniz başarıyla güncellendi.' });
      await refreshUser(); // Update user in context
    } catch (error: any) {
      setProfileMessage({ type: 'error', text: error.message || 'Profil güncellenirken bir hata oluştu.' });
    } finally {
      setProfileLoading(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordLoading(true);
    setPasswordMessage({ type: '', text: '' });
    try {
      await apiFetch('/users/password', {
        method: 'PUT',
        body: JSON.stringify({ oldPassword, newPassword }),
      });
      setPasswordMessage({ type: 'success', text: 'Şifreniz başarıyla değiştirildi.' });
      setOldPassword('');
      setNewPassword('');
    } catch (error: any) {
      setPasswordMessage({ type: 'error', text: error.message || 'Şifre değiştirilirken bir hata oluştu.' });
    } finally {
      setPasswordLoading(false);
    }
  };

  const handleDeleteAccount = async () => {
    setDeleteLoading(true);
    try {
      await apiFetch('/users/account', {
        method: 'DELETE',
      });
      logout();
      navigate('/');
    } catch (error: any) {
      alert(error.message || 'Hesap silinirken bir hata oluştu.');
      setDeleteLoading(false);
      setIsDeleteModalOpen(false);
    }
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 py-16 px-6 md:px-12 relative overflow-hidden">
      {/* Background Gradients */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-cyan-600/10 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-0 right-1/4 w-[400px] h-[400px] bg-teal-600/10 rounded-full blur-[100px] pointer-events-none"></div>

      <div className="max-w-4xl mx-auto relative z-10">
        <button onClick={() => navigate(-1)} className="inline-flex items-center gap-2 text-cyan-400 hover:text-cyan-300 transition-colors mb-8 group bg-transparent border-0 cursor-pointer p-0">
          <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
          <span>Geri Dön</span>
        </button>

        <h1 className="text-4xl font-bold mb-2">Hesap Ayarları</h1>
        <p className="text-neutral-400 mb-10">Kişisel bilgilerinizi, şifrenizi ve hesabınızı buradan yönetebilirsiniz.</p>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Profile Settings */}
          <div className="lg:col-span-2 space-y-8">
            <section className="glass rounded-2xl p-8 border border-white/5 relative overflow-hidden group">
              <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-cyan-500 to-teal-500"></div>
              <div className="flex items-center gap-3 mb-6">
                <User className="w-6 h-6 text-cyan-400" />
                <h2 className="text-2xl font-semibold">Profil Bilgileri</h2>
              </div>

              {profileMessage.text && (
                <div className={`p-4 rounded-xl mb-6 border ${profileMessage.type === 'success' ? 'bg-green-500/10 border-green-500/20 text-green-400' : 'bg-red-500/10 border-red-500/20 text-red-400'}`}>
                  {profileMessage.text}
                </div>
              )}

              <form onSubmit={handleUpdateProfile} className="space-y-5">
                <div>
                  <label className="block text-sm font-medium text-neutral-300 mb-2">Ad Soyad</label>
                  <input
                    type="text"
                    value={profileName}
                    onChange={(e) => setProfileName(e.target.value)}
                    required
                    className="w-full bg-neutral-900/50 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-neutral-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500 transition-all"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-300 mb-2">E-Posta Adresi</label>
                  <input
                    type="email"
                    value={profileEmail}
                    onChange={(e) => setProfileEmail(e.target.value)}
                    required
                    className="w-full bg-neutral-900/50 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-neutral-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500 transition-all"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-300 mb-2">Kayıtlı Fatura Adresi (İsteğe Bağlı)</label>
                  <textarea
                    rows={3}
                    value={profileBillingAddress}
                    onChange={(e) => setProfileBillingAddress(e.target.value)}
                    placeholder="Sepette otomatik doldurulacak fatura adresi..."
                    className="w-full bg-neutral-900/50 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-neutral-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500 transition-all resize-none"
                  />
                </div>
                <div className="flex justify-end pt-2">
                  <button
                    type="submit"
                    disabled={profileLoading}
                    className="flex items-center gap-2 bg-cyan-600 hover:bg-cyan-700 disabled:opacity-50 text-white px-6 py-3 rounded-xl font-semibold transition-all shadow-lg shadow-cyan-600/20"
                  >
                    {profileLoading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Save className="w-5 h-5" />}
                    Güncelle
                  </button>
                </div>
              </form>
            </section>

            {/* Password Settings */}
            <section className="glass rounded-2xl p-8 border border-white/5 relative overflow-hidden group">
              <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-teal-500 to-blue-500"></div>
              <div className="flex items-center gap-3 mb-6">
                <Lock className="w-6 h-6 text-teal-400" />
                <h2 className="text-2xl font-semibold">Şifre Değiştir</h2>
              </div>

              {passwordMessage.text && (
                <div className={`p-4 rounded-xl mb-6 border ${passwordMessage.type === 'success' ? 'bg-green-500/10 border-green-500/20 text-green-400' : 'bg-red-500/10 border-red-500/20 text-red-400'}`}>
                  {passwordMessage.text}
                </div>
              )}

              <form onSubmit={handleChangePassword} className="space-y-5">
                <div>
                  <label className="block text-sm font-medium text-neutral-300 mb-2">Mevcut Şifre</label>
                  <input
                    type="password"
                    value={oldPassword}
                    onChange={(e) => setOldPassword(e.target.value)}
                    required
                    className="w-full bg-neutral-900/50 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-neutral-500 focus:outline-none focus:ring-2 focus:ring-teal-500/50 focus:border-teal-500 transition-all"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-300 mb-2">Yeni Şifre</label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                    minLength={6}
                    className="w-full bg-neutral-900/50 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-neutral-500 focus:outline-none focus:ring-2 focus:ring-teal-500/50 focus:border-teal-500 transition-all"
                  />
                </div>
                <div className="flex justify-end pt-2">
                  <button
                    type="submit"
                    disabled={passwordLoading}
                    className="flex items-center gap-2 bg-teal-600 hover:bg-teal-700 disabled:opacity-50 text-white px-6 py-3 rounded-xl font-semibold transition-all shadow-lg shadow-teal-600/20"
                  >
                    {passwordLoading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Save className="w-5 h-5" />}
                    Şifreyi Güncelle
                  </button>
                </div>
              </form>
            </section>
          </div>

          {/* Account Deletion Sidebar */}
          <div className="lg:col-span-1">
            <section className="glass rounded-2xl p-8 border border-red-500/20 bg-red-950/10 relative overflow-hidden aspect-square flex flex-col justify-center">
              <div className="absolute top-0 left-0 w-1 h-full bg-red-500"></div>
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <AlertTriangle className="w-6 h-6 text-red-500" />
                  <h2 className="text-xl font-bold text-red-500">Tehlikeli Bölge</h2>
                </div>
                <p className="text-neutral-400 text-sm mb-6 leading-relaxed">
                  Hesabınızı ve sipariş geçmişinizi kalıcı olarak siler. Bu işlem geri alınamaz.
                </p>
              </div>

              <button
                onClick={() => setIsDeleteModalOpen(true)}
                className="w-full flex items-center justify-center gap-2 bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-500 px-6 py-3 rounded-xl font-semibold transition-all"
              >
                <Trash2 className="w-5 h-5" />
                Hesabımı Sil
              </button>
            </section>
          </div>

        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {isDeleteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="glass max-w-md w-full rounded-3xl p-8 border border-red-500/20 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-red-500 to-orange-500"></div>
            
            <div className="w-16 h-16 bg-red-500/10 border border-red-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
              <AlertTriangle className="w-8 h-8 text-red-500" />
            </div>

            <h3 className="text-2xl font-bold text-center mb-4">Emin misiniz?</h3>
            <p className="text-neutral-300 text-center mb-8 leading-relaxed">
              Hesabınızı ve hesabınıza bağlı tüm verileri kalıcı olarak silmek üzeresiniz. Onaylıyor musunuz?
            </p>

            <div className="flex gap-4">
              <button
                onClick={() => setIsDeleteModalOpen(false)}
                className="flex-1 bg-neutral-800 hover:bg-neutral-700 text-white py-3 rounded-xl font-semibold transition-colors"
                disabled={deleteLoading}
              >
                Vazgeç
              </button>
              <button
                onClick={handleDeleteAccount}
                disabled={deleteLoading}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white py-3 rounded-xl font-semibold transition-colors shadow-lg shadow-red-600/20 flex items-center justify-center gap-2"
              >
                {deleteLoading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : 'Evet, Sil'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
