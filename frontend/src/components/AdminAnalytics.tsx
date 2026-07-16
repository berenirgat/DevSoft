import React, { useEffect, useState } from 'react';
import { apiFetch } from '../utils/api';
import { TrendingUp, Package, ShoppingCart, Users, Eye, X, Calendar } from 'lucide-react';

interface OverallStats {
  totalRevenue: number;
  totalOrders: number;
  totalItemsSold: number;
}

interface ProductStat {
  productId: number;
  title: string;
  totalSold: number;
  revenue: number;
}

interface BuyerDetail {
  userName: string;
  userEmail: string;
  quantity: number;
  priceAtPurchase: number;
  originalPrice: number;
  orderDate: string;
}

export const AdminAnalytics: React.FC = () => {
  const [overall, setOverall] = useState<OverallStats | null>(null);
  const [products, setProducts] = useState<ProductStat[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [selectedProduct, setSelectedProduct] = useState<ProductStat | null>(null);
  const [buyers, setBuyers] = useState<BuyerDetail[]>([]);
  const [buyersLoading, setBuyersLoading] = useState(false);

  const [aiReport, setAiReport] = useState<string | null>(null);
  const [aiReportLoading, setAiReportLoading] = useState(false);

  const generateAiReport = async () => {
    setAiReportLoading(true);
    setAiReport(null);
    try {
      const data = await apiFetch('/ai/dashboard-analysis', {
        method: 'POST'
      });
      if (data && data.report) {
        setAiReport(data.report);
      } else {
        alert('Yapay zeka analiz raporu oluşturulamadı.');
      }
    } catch (err: any) {
      alert(err.message || 'AI Raporu oluşturulurken bir hata oluştu.');
    } finally {
      setAiReportLoading(false);
    }
  };

  const renderMarkdown = (text: string) => {
    return text.split('\n').map((line, idx) => {
      let trimmed = line.trim();
      if (!trimmed) return <div key={idx} className="h-2" />;

      // Header headers
      if (trimmed.startsWith('###')) {
        return <h4 key={idx} className="text-sm font-bold text-purple-300 mt-3 mb-1">{trimmed.replace(/^###\s*/, '')}</h4>;
      }
      if (trimmed.startsWith('##')) {
        return <h3 key={idx} className="text-base font-extrabold text-purple-200 mt-4 mb-2">{trimmed.replace(/^##\s*/, '')}</h3>;
      }
      if (trimmed.startsWith('#') || trimmed.startsWith('📊')) {
        return <h3 key={idx} className="text-lg font-black text-white mt-4 mb-2 border-b border-purple-500/20 pb-1.5">{trimmed.replace(/^#\s*/, '')}</h3>;
      }

      // Bullets
      let isBullet = false;
      if (trimmed.startsWith('-') || trimmed.startsWith('*')) {
        trimmed = trimmed.replace(/^[-*]\s*/, '');
        isBullet = true;
      }

      // Bold parsing
      const parts = trimmed.split(/\*\*([^*]+)\*\*/g);
      const content = parts.map((part, pIdx) => {
        if (pIdx % 2 === 1) {
          return <strong key={pIdx} className="text-white font-extrabold">{part}</strong>;
        }
        return part;
      });

      if (isBullet) {
        return (
          <div key={idx} className="flex gap-2.5 items-start text-neutral-300 text-sm py-1.5 pl-2 leading-relaxed">
            <span className="text-purple-400 mt-1 flex-shrink-0 text-[10px]">●</span>
            <div>{content}</div>
          </div>
        );
      }

      return <p key={idx} className="text-neutral-300 text-sm leading-relaxed py-1">{content}</p>;
    });
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const [overallData, productsData] = await Promise.all([
        apiFetch('/analytics/overall'),
        apiFetch('/analytics/products')
      ]);
      setOverall(overallData);
      setProducts(productsData);
    } catch (err: any) {
      setError(err.message || 'Analiz verileri yüklenirken hata oluştu.');
    } finally {
      setLoading(false);
    }
  };

  const viewBuyers = async (product: ProductStat) => {
    setSelectedProduct(product);
    setBuyersLoading(true);
    try {
      const data = await apiFetch(`/analytics/products/${product.productId}`);
      setBuyers(data);
    } catch (err: any) {
      alert(err.message || 'Müşteri detayları yüklenemedi.');
    } finally {
      setBuyersLoading(false);
    }
  };

  const closeModal = () => {
    setSelectedProduct(null);
    setBuyers([]);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-20">
        <div className="w-8 h-8 border-t-2 border-b-2 border-cyan-500 rounded-full animate-spin"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-xl text-center">
        {error}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Overall Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-neutral-900/50 backdrop-blur-md border border-white/5 rounded-2xl p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-cyan-500/10 flex items-center justify-center text-cyan-400">
              <TrendingUp size={24} />
            </div>
            <div>
              <p className="text-sm text-neutral-400 font-medium">Toplam Ciro</p>
              <h3 className="text-2xl font-bold text-white">₺{overall?.totalRevenue.toLocaleString('tr-TR', { minimumFractionDigits: 2 })}</h3>
            </div>
          </div>
        </div>

        <div className="bg-neutral-900/50 backdrop-blur-md border border-white/5 rounded-2xl p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-teal-500/10 flex items-center justify-center text-teal-400">
              <ShoppingCart size={24} />
            </div>
            <div>
              <p className="text-sm text-neutral-400 font-medium">Toplam Sipariş</p>
              <h3 className="text-2xl font-bold text-white">{overall?.totalOrders}</h3>
            </div>
          </div>
        </div>

        <div className="bg-neutral-900/50 backdrop-blur-md border border-white/5 rounded-2xl p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-purple-500/10 flex items-center justify-center text-purple-400">
              <Package size={24} />
            </div>
            <div>
              <p className="text-sm text-neutral-400 font-medium">Satılan Ürün Adedi</p>
              <h3 className="text-2xl font-bold text-white">{overall?.totalItemsSold}</h3>
            </div>
          </div>
        </div>
      </div>

      {/* AI Summary Report Card */}
      {aiReport && (
        <div className="bg-neutral-900/50 backdrop-blur-md border border-purple-500/20 rounded-2xl p-6 shadow-[0_0_30px_rgba(168,85,247,0.05)] relative overflow-hidden animate-fadeIn flex flex-col gap-4">
          <div className="absolute top-0 left-0 w-1.5 h-full bg-gradient-to-b from-purple-500 to-indigo-500"></div>
          <div className="flex items-center justify-between border-b border-white/5 pb-3">
            <div className="flex items-center gap-2">
              <span className="text-lg">✨</span>
              <h3 className="font-extrabold text-white text-base md:text-lg tracking-tight">Akıllı Finans Analisti - AI Raporu</h3>
            </div>
            <button
              onClick={() => setAiReport(null)}
              className="p-1.5 hover:bg-white/5 rounded-lg text-neutral-400 hover:text-white transition-colors cursor-pointer"
            >
              <X size={16} />
            </button>
          </div>
          <div className="flex flex-col gap-1 pr-2 max-h-[400px] overflow-y-auto custom-scrollbar">
            {renderMarkdown(aiReport)}
          </div>
        </div>
      )}

      {/* Products Table */}
      <div className="bg-neutral-900/50 backdrop-blur-md border border-white/5 rounded-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-white/5 flex items-center justify-between">
          <h3 className="text-lg font-bold text-white">Ürün Bazlı Satış Analizi</h3>
          <button
            onClick={generateAiReport}
            disabled={aiReportLoading}
            className="bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 shadow-[0_0_15px_rgba(168,85,247,0.4)] hover:shadow-[0_0_25px_rgba(168,85,247,0.7)] border border-purple-500/30 hover:border-purple-400/50 transition-all duration-300 text-white font-bold text-xs md:text-sm px-4 py-2.5 rounded-xl flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {aiReportLoading ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                <span>Analiz Ediliyor...</span>
              </>
            ) : (
              <>
                <span>✨ AI Özet Raporu Oluştur</span>
              </>
            )}
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-white/5 bg-white/5 text-xs uppercase tracking-wider text-neutral-400">
                <th className="px-6 py-4 font-medium">Ürün Adı</th>
                <th className="px-6 py-4 font-medium text-center">Satış Adedi</th>
                <th className="px-6 py-4 font-medium text-right">Elde Edilen Gelir</th>
                <th className="px-6 py-4 font-medium text-center">Aksiyon</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {products.map(p => (
                <tr key={p.productId} className="hover:bg-white/5 transition-colors">
                  <td className="px-6 py-4 text-sm text-neutral-200">{p.title}</td>
                  <td className="px-6 py-4 text-sm text-center">
                    <span className="bg-neutral-800 text-cyan-300 px-2 py-1 rounded-lg font-mono">
                      {p.totalSold}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-right font-mono text-teal-400">
                    ₺{p.revenue.toLocaleString('tr-TR', { minimumFractionDigits: 2 })}
                  </td>
                  <td className="px-6 py-4 text-center">
                    <button
                      onClick={() => viewBuyers(p)}
                      className="p-2 hover:bg-white/10 rounded-lg text-neutral-400 hover:text-white transition-colors inline-flex"
                      title="Müşteri Detaylarını Gör"
                    >
                      <Eye size={18} />
                    </button>
                  </td>
                </tr>
              ))}
              {products.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-6 py-8 text-center text-sm text-neutral-500">
                    Henüz satılan bir ürün bulunmuyor.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Buyers Modal */}
      {selectedProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-neutral-900 border border-white/10 rounded-2xl w-full max-w-3xl max-h-[85vh] flex flex-col shadow-2xl">
            <div className="flex items-center justify-between p-6 border-b border-white/5">
              <div>
                <h3 className="text-xl font-bold text-white">{selectedProduct.title}</h3>
                <p className="text-sm text-neutral-400 mt-1">Bu ürünü satın alan müşteriler</p>
              </div>
              <button onClick={closeModal} className="p-2 hover:bg-white/10 rounded-xl transition-colors">
                <X className="w-5 h-5 text-neutral-400" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto flex-1">
              {buyersLoading ? (
                <div className="flex justify-center py-10">
                  <div className="w-6 h-6 border-t-2 border-b-2 border-cyan-500 rounded-full animate-spin"></div>
                </div>
              ) : buyers.length > 0 ? (
                <div className="space-y-4">
                  {buyers.map((buyer, idx) => (
                    <div key={idx} className="bg-neutral-800/50 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-white/5">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-full bg-cyan-500/10 flex items-center justify-center text-cyan-400 shrink-0">
                          <Users size={20} />
                        </div>
                        <div>
                          <p className="font-medium text-neutral-200">{buyer.userName}</p>
                          <p className="text-xs text-neutral-400">{buyer.userEmail}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-6 sm:justify-end text-sm">
                        <div className="text-center sm:text-right">
                          <p className="text-xs text-neutral-500 mb-1 flex items-center gap-1"><Calendar size={12}/> Tarih</p>
                          <p className="text-neutral-300 font-mono text-xs">{new Date(buyer.orderDate).toLocaleDateString('tr-TR')} {new Date(buyer.orderDate).toLocaleTimeString('tr-TR', {hour: '2-digit', minute:'2-digit'})}</p>
                        </div>
                        <div className="text-center sm:text-right">
                          <p className="text-xs text-neutral-500 mb-1">Adet</p>
                          <p className="text-cyan-400 font-bold">{buyer.quantity}</p>
                        </div>
                        <div className="text-center sm:text-right">
                          <p className="text-xs text-neutral-500 mb-1">Birim Fiyat</p>
                          <div className="flex flex-col items-center sm:items-end">
                            {buyer.priceAtPurchase < buyer.originalPrice && (
                              <span className="text-[10px] text-neutral-500 line-through font-mono">
                                ₺{buyer.originalPrice.toLocaleString('tr-TR', { minimumFractionDigits: 2 })}
                              </span>
                            )}
                            <p className="text-teal-400 font-mono flex items-center gap-1.5 justify-center sm:justify-end">
                              ₺{buyer.priceAtPurchase.toLocaleString('tr-TR', { minimumFractionDigits: 2 })}
                              {buyer.priceAtPurchase < buyer.originalPrice && (
                                <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 whitespace-nowrap">
                                  İndirimli
                                </span>
                              )}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-10 text-neutral-500">
                  Bu ürün için sipariş detayı bulunamadı.
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
