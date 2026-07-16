import React, { useEffect, useState } from 'react';
import { apiFetch } from '../utils/api';
import { Package, ShieldCheck, ShieldAlert, Shield, Calendar, CreditCard, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

export const Orders: React.FC = () => {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchOrders = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await apiFetch('/payment/orders');
      setOrders(data);
    } catch (err: any) {
      setError(err.message || 'Sipariş geçmişiniz alınamadı.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' }).format(price);
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('tr-TR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center bg-neutral-950">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-cyan-500"></div>
        <span className="text-neutral-400 text-sm mt-4 font-semibold">Siparişleriniz Alınıyor...</span>
      </div>
    );
  }

  return (
    <div className="bg-neutral-950 text-neutral-100 min-h-screen py-12 px-6 md:px-12">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-black mb-8 border-l-4 border-cyan-500 pl-4">Sipariş Geçmişim</h1>

        {error ? (
          <div className="glass p-6 rounded-xl border border-rose-500/10 text-rose-400 text-center">
            {error}
          </div>
        ) : orders.length === 0 ? (
          <div className="glass p-12 rounded-2xl border border-white/5 text-center flex flex-col items-center gap-6">
            <div className="p-4 bg-cyan-500/10 border border-cyan-500/20 rounded-full text-cyan-400">
              <Package className="w-12 h-12" />
            </div>
            <div>
              <h3 className="text-xl font-bold mb-2">Henüz Siparişiniz Yok</h3>
              <p className="text-neutral-400 text-sm max-w-sm">Daha önce herhangi bir satın alma işlemi yapmadınız.</p>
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
            {orders.map((order) => (
              <div key={order.id} className="glass rounded-2xl border border-white/5 overflow-hidden shadow-lg">
                
                {/* Header details */}
                <div className="bg-neutral-900/40 p-5 border-b border-white/5 flex flex-wrap justify-between items-center gap-4 text-sm">
                  <div className="flex gap-6">
                    <div className="flex flex-col gap-1">
                      <span className="text-xs text-neutral-500 uppercase font-bold tracking-wider">Sipariş No</span>
                      <span className="font-bold text-neutral-200">{order.shopierOrderNumber}</span>
                    </div>
                    <div className="flex flex-col gap-1">
                      <span className="text-xs text-neutral-500 uppercase font-bold tracking-wider">Tarih</span>
                      <span className="text-neutral-300 flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-neutral-500" /> {formatDate(order.createdAt)}
                      </span>
                    </div>
                    <div className="flex flex-col gap-1">
                      <span className="text-xs text-neutral-500 uppercase font-bold tracking-wider">Toplam</span>
                      <span className="font-bold text-cyan-300 flex items-center gap-1.5">
                        <CreditCard className="w-3.5 h-3.5 text-cyan-400" /> {formatPrice(order.finalTotal > 0 ? order.finalTotal : order.totalPrice)}
                      </span>
                      {order.discountApplied > 0 && (
                        <span className="text-[10px] text-emerald-400 font-semibold bg-emerald-500/10 px-1.5 py-0.5 rounded w-max mt-0.5">
                          {formatPrice(order.discountApplied)} İndirim Uygulandı
                        </span>
                      )}
                    </div>
                  </div>

                  <div>
                    {order.status === 'Paid' ? (
                      <span className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 px-3 py-1 rounded-full flex items-center gap-1 text-xs font-bold">
                        <ShieldCheck className="w-3.5 h-3.5" /> Ödeme Onaylandı
                      </span>
                    ) : order.status === 'Pending' ? (
                      <span className="bg-amber-500/10 border border-amber-500/20 text-amber-400 px-3 py-1 rounded-full flex items-center gap-1 text-xs font-bold animate-pulse">
                        <Shield className="w-3.5 h-3.5" /> Ödeme Bekleniyor
                      </span>
                    ) : (
                      <span className="bg-rose-500/10 border border-rose-500/20 text-rose-400 px-3 py-1 rounded-full flex items-center gap-1 text-xs font-bold">
                        <ShieldAlert className="w-3.5 h-3.5" /> Ödeme Başarısız
                      </span>
                    )}
                  </div>
                </div>

                {/* Order Items */}
                <div className="p-5 flex flex-col gap-4">
                  {order.items.map((item: any, idx: number) => (
                    <div key={idx} className="flex justify-between items-center text-sm">
                      <div className="flex flex-col">
                        <span className="font-bold text-neutral-200">{item.productTitle}</span>
                        <span className="text-xs text-neutral-500 mt-0.5">Miktar: {item.quantity}</span>
                      </div>
                      <span className="font-semibold text-neutral-300">{formatPrice(item.price * item.quantity)}</span>
                    </div>
                  ))}
                </div>

              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
