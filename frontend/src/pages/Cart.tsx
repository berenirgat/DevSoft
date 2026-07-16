import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch, getMediaUrl } from '../utils/api';
import { ShoppingBag, Trash2, CreditCard, Plus, Minus, ArrowLeft, AlertCircle } from 'lucide-react';

export const Cart: React.FC = () => {
  const [cartItems, setCartItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [error, setError] = useState('');

  const [billingAddress, setBillingAddress] = useState('');
  const [saveAddressToProfile, setSaveAddressToProfile] = useState(false);
  const [discountCode, setDiscountCode] = useState('');
  const [appliedDiscount, setAppliedDiscount] = useState<{ code: string, amount: number } | null>(null);
  const [discountLoading, setDiscountLoading] = useState(false);
  const [discountError, setDiscountError] = useState('');
  const [discountSuccess, setDiscountSuccess] = useState('');
  const [recommendation, setRecommendation] = useState<any>(null);
  const [recLoading, setRecLoading] = useState(false);

  const fetchCart = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await apiFetch('/cart');
      setCartItems(data);
    } catch (err: any) {
      setError(err.message || 'Sepetiniz alınamadı.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCart();
    
    // Fetch user profile for billing address
    const fetchProfile = async () => {
      try {
        const user = await apiFetch('/auth/me');
        if (user && user.billingAddress) {
          setBillingAddress(user.billingAddress);
        }
      } catch (err) {}
    };
    fetchProfile();
  }, []);

  const fetchRecommendation = async () => {
    if (cartItems.length === 0) {
      setRecommendation(null);
      return;
    }
    setRecLoading(true);
    try {
      const data = await apiFetch('/ai/cart-recommendation', {
        method: 'POST'
      });
      setRecommendation(data);
    } catch (err) {
      console.error("Öneri alınamadı", err);
    } finally {
      setRecLoading(false);
    }
  };

  const handleAddRecommendationToCart = async (productId: number) => {
    try {
      await apiFetch('/cart', {
        method: 'POST',
        body: JSON.stringify({
          productId,
          quantity: 1
        })
      });
      fetchCart();
      setRecommendation(null);
    } catch (err: any) {
      alert(err.message || 'Sepete eklenirken bir hata oluştu.');
    }
  };

  useEffect(() => {
    if (cartItems.length > 0) {
      fetchRecommendation();
    } else {
      setRecommendation(null);
    }
  }, [cartItems.length]);

  const handleUpdateQuantity = async (id: number, newQty: number, maxStock: number) => {
    if (newQty <= 0) return;
    if (newQty > maxStock) return;

    try {
      await apiFetch(`/cart/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ quantity: newQty })
      });
      // Fast state update
      setCartItems(prev => prev.map(item => item.id === id ? { ...item, quantity: newQty } : item));
    } catch (err: any) {
      alert(err.message || "Sepet güncellenemedi.");
    }
  };

  const handleRemoveItem = async (id: number) => {
    try {
      await apiFetch(`/cart/${id}`, { method: 'DELETE' });
      setCartItems(prev => prev.filter(item => item.id !== id));
    } catch (err: any) {
      alert(err.message || "Sepetten silinemedi.");
    }
  };

  const handleApplyDiscount = async () => {
    if (!discountCode.trim()) return;
    setDiscountLoading(true);
    setDiscountError('');
    setDiscountSuccess('');
    try {
      const data = await apiFetch('/payment/validate-discount', {
        method: 'POST',
        body: JSON.stringify({ code: discountCode })
      });
      setAppliedDiscount({ code: data.code, amount: data.discountApplied });
      setDiscountSuccess(data.message || 'İndirim uygulandı!');
    } catch (err: any) {
      setDiscountError(err.message || 'Kod doğrulanamadı.');
      setAppliedDiscount(null);
    } finally {
      setDiscountLoading(false);
    }
  };

  const handleCheckout = async () => {
    if (!billingAddress.trim()) {
      setError('Lütfen satın alma için fatura adresini doldurun.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setCheckoutLoading(true);
    setError('');
    try {
      const response = await apiFetch('/payment/checkout', { 
        method: 'POST',
        body: JSON.stringify({
          billingAddress,
          saveAddressToProfile,
          discountCode: appliedDiscount?.code
        })
      });
      // Redirect to the returned simulation checkout page
      if (response && response.paymentUrl) {
        window.location.href = response.paymentUrl;
      }
    } catch (err: any) {
      setError(err.message || "Ödeme başlatılamadı.");
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setCheckoutLoading(false);
    }
  };

  const calculateTotal = () => {
    return cartItems.reduce((acc, item) => acc + item.productPrice * item.quantity, 0);
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' }).format(price);
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center bg-neutral-950">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-cyan-500"></div>
        <span className="text-neutral-400 text-sm mt-4 font-semibold">Sepetiniz Alınıyor...</span>
      </div>
    );
  }

  return (
    <div className="bg-neutral-950 text-neutral-100 min-h-screen py-12 px-6 md:px-12">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-black mb-8 border-l-4 border-cyan-500 pl-4">Sepetim</h1>

        {error && (
          <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 p-4 rounded-xl flex items-start gap-3 text-sm mb-6">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {cartItems.length === 0 ? (
          <div className="glass p-12 rounded-2xl border border-white/5 text-center flex flex-col items-center gap-6">
            <div className="p-4 bg-cyan-500/10 border border-cyan-500/20 rounded-full text-cyan-400 shadow-inner">
              <ShoppingBag className="w-12 h-12" />
            </div>
            <div>
              <h3 className="text-xl font-bold mb-2">Sepetiniz Boş</h3>
              <p className="text-neutral-400 text-sm max-w-sm">Görünüşe göre sepetinizde herhangi bir ürün yok. Mağazamızdaki ürünleri keşfederek başlayabilirsiniz.</p>
            </div>
            <Link
              to="/"
              className="bg-cyan-600 hover:bg-cyan-700 text-white font-semibold px-6 py-3 rounded-xl transition-all shadow-lg shadow-cyan-600/10 flex items-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              Alışverişe Başla
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            
            {/* Cart Items List */}
            <div className="lg:col-span-2 flex flex-col gap-4">
              {cartItems.map((item) => (
                <div key={item.id} className="glass p-4 rounded-xl border border-white/5 flex gap-4 items-center justify-between">
                  <div className="w-20 h-14 rounded-lg overflow-hidden bg-neutral-900 flex-shrink-0">
                    <img src={getMediaUrl(item.productMainImage)} alt={item.productTitle} className="w-full h-full object-cover" />
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-neutral-100 text-sm md:text-base line-clamp-1">{item.productTitle}</h3>
                    <p className="text-xs text-cyan-300 font-semibold mt-0.5">{formatPrice(item.productPrice)}</p>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="flex items-center bg-neutral-900 border border-white/5 rounded-lg overflow-hidden">
                      <button
                        onClick={() => handleUpdateQuantity(item.id, item.quantity - 1, item.stockQuantity)}
                        disabled={item.quantity <= 1}
                        className="p-1.5 hover:bg-neutral-800 text-neutral-400 disabled:opacity-30 cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-8 text-center text-sm font-bold text-neutral-200">{item.quantity}</span>
                      <button
                        onClick={() => handleUpdateQuantity(item.id, item.quantity + 1, item.stockQuantity)}
                        disabled={item.quantity >= item.stockQuantity}
                        className="p-1.5 hover:bg-neutral-800 text-neutral-400 disabled:opacity-30 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <button
                      onClick={() => handleRemoveItem(item.id)}
                      className="p-2 text-neutral-500 hover:text-rose-400 transition-colors border border-white/5 rounded-lg hover:bg-rose-500/10 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}

              {/* AI Bundle Architect Recommendation Banner */}
              {recLoading ? (
                <div className="glass p-6 rounded-2xl border border-cyan-500/10 flex items-center justify-center gap-3 mt-4">
                  <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-cyan-500"></div>
                  <span className="text-sm text-neutral-400 font-medium">AI Sepetinizi Analiz Ediyor...</span>
                </div>
              ) : recommendation && recommendation.recommendedProduct ? (
                <div className="relative overflow-hidden rounded-2xl border border-cyan-500/20 bg-gradient-to-r from-cyan-950/20 to-violet-950/30 p-6 shadow-xl mt-4 flex flex-col gap-4">
                  
                  {/* Decorative light glows */}
                  <div className="absolute -top-12 -right-12 w-36 h-36 bg-cyan-500/10 rounded-full blur-2xl pointer-events-none"></div>
                  <div className="absolute -bottom-12 -left-12 w-36 h-36 bg-violet-500/10 rounded-full blur-2xl pointer-events-none"></div>

                  <div className="flex items-center gap-2 text-cyan-400 text-xs font-black uppercase tracking-wider relative z-10">
                    <span className="flex h-2 w-2 relative">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-500"></span>
                    </span>
                    <span>✨ AI Paket Önerici (AI Bundle Architect)</span>
                  </div>

                  <p className="text-neutral-300 text-sm italic leading-relaxed pl-3 border-l-2 border-cyan-500/40 relative z-10">
                    "{recommendation.recommendationMessage}"
                  </p>

                  {/* Recommended Product Box */}
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-neutral-900/60 border border-white/5 p-4 rounded-xl backdrop-blur-md relative z-10">
                    <div className="flex gap-4 items-center">
                      <div className="w-16 h-12 rounded-lg overflow-hidden bg-neutral-950 border border-white/5 flex-shrink-0 flex items-center justify-center">
                        <img 
                          src={recommendation.recommendedProduct.media && recommendation.recommendedProduct.media.length > 0 
                            ? getMediaUrl(recommendation.recommendedProduct.media[0].filePath) 
                            : '/placeholder.jpg'} 
                          alt={recommendation.recommendedProduct.title} 
                          className="w-full h-full object-cover" 
                        />
                      </div>
                      <div>
                        <h4 className="font-extrabold text-neutral-100 text-sm">{recommendation.recommendedProduct.title}</h4>
                        <p className="text-xs text-cyan-300 font-semibold mt-0.5">{formatPrice(recommendation.recommendedProduct.price)}</p>
                      </div>
                    </div>

                    <button
                      onClick={() => handleAddRecommendationToCart(recommendation.recommendedProduct.id)}
                      className="w-full sm:w-auto bg-gradient-to-r from-cyan-600 to-teal-600 hover:from-cyan-500 hover:to-teal-500 text-white font-bold px-5 py-2.5 rounded-xl transition-all shadow-md shadow-cyan-600/15 cursor-pointer text-xs uppercase tracking-wider"
                    >
                      Sepete Ekle
                    </button>
                  </div>
                </div>
              ) : null}

              {/* Billing Address */}
              <div className="glass p-6 rounded-2xl border border-white/5 mt-4">
                <h3 className="text-lg font-bold mb-4">Fatura Adresi</h3>
                <textarea
                  rows={3}
                  required
                  value={billingAddress}
                  onChange={(e) => setBillingAddress(e.target.value)}
                  placeholder="Açık adres, İlçe, İl..."
                  className="w-full bg-neutral-900 border border-white/5 focus:border-cyan-500/50 rounded-xl p-4 text-sm text-neutral-100 focus:outline-none placeholder:text-neutral-700 resize-none mb-3"
                />
                <label className="flex items-center gap-2 text-sm text-neutral-400 cursor-pointer w-max hover:text-neutral-300">
                  <input
                    type="checkbox"
                    checked={saveAddressToProfile}
                    onChange={(e) => setSaveAddressToProfile(e.target.checked)}
                    className="rounded border-white/10 bg-neutral-900 text-cyan-500 focus:ring-cyan-500/50"
                  />
                  Bu adresi profilime kaydet
                </label>
              </div>
            </div>

            {/* Order Summary */}
            <div className="glass p-6 rounded-2xl border border-white/5 flex flex-col gap-6">
              <h3 className="text-lg font-bold border-b border-white/5 pb-3">Sipariş Özeti</h3>
              
              <div className="flex justify-between text-sm text-neutral-400">
                <span>Ara Toplam</span>
                <span>{formatPrice(calculateTotal())}</span>
              </div>
              <div className="flex justify-between text-sm text-neutral-400">
                <span>KDV (%20)</span>
                <span>Dahil</span>
              </div>

              <div className="h-px bg-white/5"></div>

              {/* Discount Code */}
              <div className="flex flex-col gap-2">
                <label className="text-xs font-bold uppercase tracking-wider text-neutral-400">İndirim Kodu</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={discountCode}
                    onChange={(e) => setDiscountCode(e.target.value.toUpperCase())}
                    placeholder="KOD GİRİN"
                    className="flex-1 min-w-0 bg-neutral-900 border border-white/5 focus:border-cyan-500/50 rounded-lg py-2 px-3 text-sm text-neutral-100 focus:outline-none placeholder:text-neutral-700 uppercase"
                  />
                  <button
                    onClick={handleApplyDiscount}
                    disabled={discountLoading || !discountCode.trim()}
                    className="flex-shrink-0 bg-neutral-800 hover:bg-neutral-700 text-neutral-200 font-bold px-4 py-2 rounded-lg transition-all text-sm disabled:opacity-50 cursor-pointer"
                  >
                    {discountLoading ? '...' : 'Uygula'}
                  </button>
                </div>
                {discountError && <p className="text-xs text-rose-400 font-semibold">{discountError}</p>}
                {discountSuccess && <p className="text-xs text-emerald-400 font-semibold">{discountSuccess}</p>}
              </div>

              {appliedDiscount && (
                <div className="flex justify-between text-sm text-emerald-400 font-bold bg-emerald-500/10 p-3 rounded-lg border border-emerald-500/20">
                  <span>İndirim ({appliedDiscount.code})</span>
                  <span>-{formatPrice(appliedDiscount.amount)}</span>
                </div>
              )}

              <div className="h-px bg-white/5"></div>

              <div className="flex justify-between items-center font-bold">
                <span className="text-neutral-300">Toplam</span>
                <span className="text-xl text-cyan-300">{formatPrice(Math.max(0, calculateTotal() - (appliedDiscount?.amount || 0)))}</span>
              </div>

              <button
                onClick={handleCheckout}
                disabled={checkoutLoading}
                className="w-full flex items-center justify-center gap-2 bg-cyan-600 hover:bg-cyan-700 disabled:bg-cyan-800/50 text-white font-bold py-3.5 rounded-xl transition-all shadow-lg shadow-cyan-600/10 cursor-pointer mt-2"
              >
                <CreditCard className="w-5 h-5" />
                <span>{checkoutLoading ? 'Ödeme Başlatılıyor...' : 'Ödeme Yap (Shopier)'}</span>
              </button>
            </div>

          </div>
        )}
      </div>
    </div>
  );
};
