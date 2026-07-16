import React, { useEffect, useState } from 'react';
import { apiFetch, getMediaUrl } from '../utils/api';
import { Key, Download, Eye, EyeOff, Copy, CheckCircle, Clock, AlertTriangle, ArrowLeft, Terminal, Play } from 'lucide-react';
import { Link } from 'react-router-dom';

export const MyProducts: React.FC = () => {
  const [licenses, setLicenses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [visibleKeys, setVisibleKeys] = useState<{ [key: string]: boolean }>({});
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [activationConfirmId, setActivationConfirmId] = useState<number | null>(null);
  const [activationLoading, setActivationLoading] = useState(false);

  const fetchPurchasedProducts = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await apiFetch('/licenses/my-licenses');
      
      const compiledLicenses = data.map((l: any) => ({
        id: l.id,
        productId: l.productId,
        productTitle: l.productTitle,
        productImage: l.productImage,
        startDate: new Date(l.startDate),
        endDate: new Date(l.endDate),
        key: l.licenseKey,
        durationMonths: l.durationMonths,
        isActivated: l.isActivated,
        hardwareId: l.hardwareId,
        statusStr: l.status,
        hasSourceFile: l.hasSourceFile
      }));

      setLicenses(compiledLicenses);
    } catch (err: any) {
      setError(err.message || 'Satın alınan ürünler yüklenemedi.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPurchasedProducts();
  }, []);

  const toggleKeyVisibility = (key: string) => {
    setVisibleKeys(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(text);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const getStatus = (startDate: Date, endDate: Date, statusStr: string) => {
    const now = new Date();
    if (statusStr === 'Suspended') {
      return { label: 'Askıya Alındı', color: 'bg-rose-500/10 border-rose-500/25 text-rose-400', icon: <AlertTriangle className="w-3.5 h-3.5" /> };
    }
    if (statusStr === 'Expired' || now > endDate) {
      return { label: 'Süresi Doldu', color: 'bg-rose-500/10 border-rose-500/25 text-rose-400', icon: <AlertTriangle className="w-3.5 h-3.5" /> };
    }
    if (now < startDate) {
      return { label: 'Beklemede', color: 'bg-amber-500/10 border-amber-500/25 text-amber-400', icon: <Clock className="w-3.5 h-3.5" /> };
    }
    return { label: 'Aktif', color: 'bg-emerald-500/10 border-emerald-500/25 text-emerald-400', icon: <CheckCircle className="w-3.5 h-3.5" /> };
  };

  const getRemainingDays = (startDate: Date, endDate: Date) => {
    const now = new Date();
    if (now < startDate) {
      const diffTime = Math.abs(startDate.getTime() - now.getTime());
      const diffHours = Math.ceil(diffTime / (1000 * 60 * 60));
      return `${diffHours} saat sonra başlıyor`;
    }
    if (now > endDate) {
      return 'Süre doldu';
    }
    const diffTime = endDate.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return `${diffDays} gün kaldı`;
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('tr-TR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const handleDownload = async (productId: number, productTitle: string) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api/products/download/${productId}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        let errMsg = 'İndirme işlemi başarısız oldu.';
        try {
          const errData = await response.json();
          errMsg = errData.message || errMsg;
        } catch {}
        throw new Error(errMsg);
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      
      const safeTitle = productTitle.replace(/[^a-zA-Z0-9]/g, '_');
      link.setAttribute('download', `${safeTitle}.zip`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err: any) {
      alert(err.message || 'Dosya indirilemedi. Yetkinizi veya satın alma durumunuzu kontrol edin.');
    }
  };

  const handleActivateLicense = async () => {
    if (!activationConfirmId) return;
    setActivationLoading(true);
    try {
      const data = await apiFetch(`/licenses/activate-start/${activationConfirmId}`, {
        method: 'POST'
      });
      alert(data?.message || 'Lisans başarıyla aktifleştirildi ve süresi başladı!');
      setActivationConfirmId(null);
      fetchPurchasedProducts();
    } catch (err: any) {
      alert(err.message || 'Lisans aktifleştirilemedi.');
    } finally {
      setActivationLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center bg-neutral-950">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-cyan-500"></div>
        <span className="text-neutral-400 text-sm mt-4 font-semibold">Lisanslarınız Alınıyor...</span>
      </div>
    );
  }

  return (
    <div className="bg-neutral-950 text-neutral-100 min-h-screen py-12 px-6 md:px-12">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-black mb-8 border-l-4 border-cyan-500 pl-4">Lisanslarım & Ürünlerim</h1>

        {error ? (
          <div className="glass p-6 rounded-xl border border-rose-500/10 text-rose-400 text-center">
            {error}
          </div>
        ) : licenses.length === 0 ? (
          <div className="glass p-12 rounded-2xl border border-white/5 text-center flex flex-col items-center gap-6">
            <div className="p-4 bg-cyan-500/10 border border-cyan-500/20 rounded-full text-cyan-400">
              <Key className="w-12 h-12" />
            </div>
            <div>
              <h3 className="text-xl font-bold mb-2">Henüz Satın Alınan Ürün Yok</h3>
              <p className="text-neutral-400 text-sm max-w-sm">Daha önce herhangi bir yazılım lisansı satın almadınız.</p>
            </div>
            <Link
              to="/"
              className="bg-cyan-600 hover:bg-cyan-700 text-white font-semibold px-6 py-3 rounded-xl transition-all shadow-lg flex items-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" /> Mağazayı İncele
            </Link>
          </div>
        ) : (
          <div className="flex flex-col gap-6">
            {licenses.map((license, idx) => {
              const status = getStatus(license.startDate, license.endDate, license.statusStr);
              const remaining = getRemainingDays(license.startDate, license.endDate);
              const isVisible = !!visibleKeys[license.key];

              return (
                <div key={idx} className="glass rounded-2xl border border-white/5 overflow-hidden shadow-lg hover:border-cyan-500/10 transition-all duration-300 p-6 flex flex-col md:flex-row gap-6 items-start md:items-center justify-between">
                  
                  {/* Left Column - Media & Info */}
                  <div className="flex gap-4 items-center">
                    <div className="w-20 h-14 rounded-lg overflow-hidden bg-neutral-900 flex-shrink-0 border border-white/5 flex items-center justify-center">
                      {license.productImage ? (
                        <img src={getMediaUrl(license.productImage)} className="w-full h-full object-cover" />
                      ) : (
                        <Terminal className="w-6 h-6 text-neutral-600" />
                      )}
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <div className="flex items-center gap-3">
                        <h3 className="font-extrabold text-neutral-100 text-base">{license.productTitle}</h3>
                        <span className={`px-2.5 py-0.5 rounded-full border text-[10px] font-bold flex items-center gap-1 ${status.color}`}>
                          {status.icon} {status.label}
                        </span>
                      </div>
                      <div className="text-xs text-neutral-500 flex flex-col gap-0.5">
                        <span>Başlangıç: <span className="text-neutral-400">{formatDate(license.startDate)}</span></span>
                        <span>Bitiş: <span className="text-neutral-400">{formatDate(license.endDate)}</span></span>
                        <span>Cihaz Kilidi: <span className="text-neutral-400">{license.isActivated ? `Aktif (${license.hardwareId})` : 'Bekleniyor (Donanıma kilitlenmedi)'}</span></span>
                      </div>
                    </div>
                  </div>

                  {/* Right Column - License Key & Download */}
                  <div className="w-full md:w-auto flex flex-col sm:flex-row md:flex-col gap-4 items-stretch md:items-end justify-end border-t border-white/5 pt-4 md:border-0 md:pt-0">
                    
                    {/* License Key Display */}
                    <div className="flex flex-col gap-1">
                      <span className="text-[10px] text-neutral-500 uppercase tracking-widest font-bold md:text-right">Lisans Anahtarı</span>
                      <div className="flex items-center bg-neutral-900 border border-white/5 rounded-xl px-3 py-2 gap-3 text-xs w-full sm:w-auto font-mono">
                        <span className="text-neutral-300 font-semibold tracking-wider">
                          {isVisible ? license.key : '••••-••••-••••-••••'}
                        </span>
                        <div className="flex items-center gap-1.5 border-l border-white/5 pl-2.5 ml-1">
                          <button
                            onClick={() => toggleKeyVisibility(license.key)}
                            className="p-1 hover:text-cyan-400 text-neutral-500 transition-colors bg-transparent border-0 cursor-pointer"
                            title={isVisible ? 'Gizle' : 'Göster'}
                          >
                            {isVisible ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                          </button>
                          <button
                            onClick={() => copyToClipboard(license.key)}
                            className="p-1 hover:text-cyan-400 text-neutral-500 transition-colors bg-transparent border-0 cursor-pointer relative"
                            title="Kopyala"
                          >
                            <Copy className="w-3.5 h-3.5" />
                            {copiedKey === license.key && (
                              <span className="absolute -top-8 left-1/2 -translate-x-1/2 bg-emerald-600 text-white font-bold text-[9px] px-1.5 py-0.5 rounded shadow">
                                Kopyalandı
                              </span>
                            )}
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-3">
                      {new Date() < license.startDate && (
                        <button
                          onClick={() => setActivationConfirmId(license.id)}
                          className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white shadow-lg shadow-emerald-600/25 px-3.5 py-2 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 text-xs font-bold"
                          title="Lisans süresini hemen başlat"
                        >
                          <Play className="w-3.5 h-3.5" /> Aktifleştir
                        </button>
                      )}
                      <span className="text-xs text-cyan-400 font-bold bg-cyan-500/10 border border-cyan-500/25 px-2.5 py-1.5 rounded-lg flex items-center gap-1.5 w-max">
                        {remaining}
                      </span>
                      {license.hasSourceFile ? (
                        <button
                          onClick={() => handleDownload(license.productId, license.productTitle)}
                          className="bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white shadow-lg shadow-indigo-600/25 px-4 py-2 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 text-xs font-bold"
                          title="Yazılımı İndir"
                        >
                          <Download className="w-3.5 h-3.5 animate-bounce" /> İndir
                        </button>
                      ) : (
                        <button
                          disabled
                          className="bg-neutral-900 text-neutral-600 border border-white/5 px-3 py-2 rounded-xl flex items-center gap-1.5 text-xs font-semibold cursor-not-allowed opacity-50"
                          title="Bu ürün için indirilebilir dosya yüklenmemiş"
                        >
                          <Download className="w-3.5 h-3.5" /> Dosya Yok
                        </button>
                      )}
                    </div>

                  </div>

                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Activation Confirmation Modal */}
      {activationConfirmId && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass max-w-md w-full rounded-2xl border border-emerald-500/20 shadow-2xl p-6 md:p-8 relative overflow-hidden animate-scaleUp flex flex-col gap-6 text-center">
            <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-emerald-500 to-teal-600"></div>

            <div className="w-16 h-16 bg-emerald-500/10 border border-emerald-500/20 rounded-full flex items-center justify-center mx-auto text-emerald-400">
              <Play className="w-6 h-6 fill-current ml-0.5" />
            </div>

            <div>
              <h3 className="text-xl font-bold text-white mb-2">Lisansı Aktifleştir</h3>
              <p className="text-neutral-400 text-sm leading-relaxed">
                Lisans süresini hemen başlatmak istediğinize emin misiniz? Bu işlem geri alınamaz ve süreniz anında başlayacaktır.
              </p>
            </div>

            <div className="flex gap-4">
              <button
                type="button"
                disabled={activationLoading}
                onClick={() => setActivationConfirmId(null)}
                className="flex-1 bg-neutral-900 border border-white/5 hover:bg-neutral-800 text-neutral-300 py-3 rounded-xl font-semibold transition-colors cursor-pointer disabled:opacity-50"
              >
                Vazgeç
              </button>
              <button
                type="button"
                disabled={activationLoading}
                onClick={handleActivateLicense}
                className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white py-3 rounded-xl font-semibold transition-colors shadow-lg shadow-emerald-600/20 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {activationLoading ? (
                  <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-white"></div>
                ) : (
                  'Evet, Başlat'
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
