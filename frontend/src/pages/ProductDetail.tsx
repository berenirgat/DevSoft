import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, useLocation, Link } from 'react-router-dom';
import { apiFetch } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { MediaCarousel } from '../components/MediaCarousel';
import { ShoppingCart, ArrowLeft, Plus, Minus, AlertCircle, CheckCircle, Heart, Tag } from 'lucide-react';
import { useWishlist } from '../context/WishlistContext';

export const ProductDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { token } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  
  const [product, setProduct] = useState<any>(null);
  const [discountCodes, setDiscountCodes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { wishlistIds, toggleWishlist } = useWishlist();
  
  const isWished = product ? wishlistIds.includes(product.id) : false;
  
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const [notification, setNotification] = useState<{ type: 'success' | 'error', message: string } | null>(null);

  const fetchProduct = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await apiFetch(`/products/${id}`);
      setProduct(data);
      
      try {
        const discountData = await apiFetch(`/discountcodes/available/${id}`);
        setDiscountCodes(Array.isArray(discountData) ? discountData : discountData ? [discountData] : []);
      } catch (err) {
        // Silently ignore discount fetch errors
      }
      
    } catch (err: any) {
      setError(err.message || 'Ürün yüklenemedi.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProduct();
  }, [id]);

  const handleIncrement = () => {
    if (quantity < (product?.stockQuantity || 1)) {
      setQuantity(quantity + 1);
    }
  };

  const handleDecrement = () => {
    if (quantity > 1) {
      setQuantity(quantity - 1);
    }
  };

  const handleAddToCart = async () => {
    setNotification(null);

    // Redirect to login if user is not authenticated
    if (!token) {
      navigate('/login', { state: { from: { pathname: `/products/${id}` } } });
      return;
    }

    setAdding(true);
    try {
      await apiFetch('/cart', {
        method: 'POST',
        body: JSON.stringify({
          productId: product.id,
          quantity: quantity
        })
      });
      setNotification({ type: 'success', message: `${quantity} adet ürün sepetinize başarıyla eklendi!` });
      // Trigger a state change to update Navbar badge
      navigate('.', { replace: true });
    } catch (err: any) {
      setNotification({ type: 'error', message: err.message || 'Sepete eklenirken bir hata oluştu.' });
    } finally {
      setAdding(false);
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' }).format(price);
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center bg-neutral-950">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-cyan-500"></div>
        <span className="text-neutral-400 text-sm mt-4 font-semibold">Detaylar Yükleniyor...</span>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="max-w-xl mx-auto px-6 py-16 text-center">
        <div className="glass p-8 rounded-2xl border border-rose-500/15 flex flex-col items-center gap-4">
          <AlertCircle className="w-10 h-10 text-rose-400" />
          <span className="text-rose-400 font-semibold">{error || 'Ürün bulunamadı.'}</span>
          <Link to="/" className="text-cyan-400 hover:text-cyan-300 font-bold flex items-center gap-1">
            <ArrowLeft className="w-4 h-4" /> Ana Sayfaya Dön
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-neutral-950 text-neutral-100 min-h-screen py-12 px-6 md:px-12">
      <div className="max-w-6xl mx-auto">
        
        {/* Back Link */}
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 text-neutral-400 hover:text-white mb-8 font-semibold transition-colors bg-transparent border-0 cursor-pointer p-0"
        >
          <ArrowLeft className="w-4 h-4" />
          Ürün Listesine Dön
        </button>

        {/* Product Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
          
          {/* Media Slider Column */}
          <div>
            <MediaCarousel mediaList={product.media} />
          </div>

          {/* Details Column */}
          <div className="flex flex-col gap-6 lg:pl-4">
            
            {/* Title & Badges */}
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-cyan-400 font-bold tracking-widest uppercase text-sm border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 rounded-full">
                  DEVSOFT
                </span>
                {product.category && (
                  <span className="text-neutral-400 font-bold tracking-widest uppercase text-xs border border-neutral-700 px-3 py-1.5 rounded-full">
                    {product.category}
                  </span>
                )}
              </div>
              <h1 className="text-3xl md:text-4xl font-black text-neutral-100 tracking-tight leading-tight">
                {product.title}
              </h1>
              <div className="flex items-center gap-3 mt-1 text-sm font-semibold">
                {product.stockQuantity <= 0 ? (
                  <span className="bg-rose-500/10 border border-rose-500/20 text-rose-400 px-3 py-1 rounded-full">
                    Tükendi
                  </span>
                ) : product.stockQuantity < 10 ? (
                  <span className="bg-amber-500/10 border border-amber-500/20 text-amber-400 px-3 py-1 rounded-full animate-pulse">
                    Son {product.stockQuantity} Ürün
                  </span>
                ) : (
                  <span className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 px-3 py-1 rounded-full">
                    Stokta Var
                  </span>
                )}
                <span className="text-neutral-500">|</span>
                <span className="text-neutral-400">Lisanslı Yazılım</span>
              </div>
              {product.supportedPlatforms && product.supportedPlatforms.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-4">
                  {product.supportedPlatforms.map((plat: string) => (
                    <span key={plat} className="text-xs font-bold text-cyan-950 bg-cyan-400 border border-cyan-500/20 px-2.5 py-1 rounded-md shadow-[0_0_10px_rgba(34,211,238,0.2)]">
                      {plat}
                    </span>
                  ))}
                </div>
              )}

              {product.tags && product.tags.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-3">
                  {product.tags.map((tag: string) => (
                    <span key={tag} className="text-xs font-semibold text-neutral-300 bg-neutral-900 border border-white/5 px-2.5 py-1 rounded-md">
                      #{tag}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Price */}
            <div className="py-4 border-y border-white/5 flex flex-col gap-3">
              <span className="text-3xl font-black text-cyan-300">
                {formatPrice(product.price)}
              </span>
              
              {discountCodes && discountCodes.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {discountCodes.map((codeObj: any) => (
                    <div key={codeObj.code} className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 p-2 px-3 rounded-lg flex items-center gap-2.5 text-[11px] font-medium w-max shadow-[0_0_15px_rgba(16,185,129,0.08)]">
                      <Tag className="w-3.5 h-3.5 text-emerald-400/80 shrink-0" />
                      <div>
                        Bu üründe <span className="font-bold">{codeObj.discountType === 'Percentage' ? `%${codeObj.discountValue}` : `${codeObj.discountValue} TL`}</span> indirim var.
                        <div className="mt-0.5 text-emerald-400/80 text-[10px]">
                          İndirim Kodu: <span className="text-white bg-emerald-500/30 px-1.5 py-0.5 rounded font-bold tracking-wider ml-1 text-[10px]">{codeObj.code}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Description */}
            <div>
              <h3 className="text-sm uppercase tracking-wider text-neutral-500 font-bold mb-2">Ürün Açıklaması</h3>
              <p className="text-neutral-300 leading-relaxed text-sm md:text-base font-normal">
                {product.description}
              </p>
            </div>

            {/* Features */}
            {(product.supportedFeatures?.length > 0 || product.unsupportedFeatures?.length > 0) && (
              <div className="py-4 border-t border-white/5">
                <h3 className="text-sm uppercase tracking-wider text-neutral-500 font-bold mb-4">Özellikler</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {product.supportedFeatures?.map((feature: string, idx: number) => (
                    <div key={`sup-${idx}`} className="flex items-start gap-2">
                      <CheckCircle className="w-5 h-5 text-emerald-500 shrink-0" />
                      <span className="text-neutral-300 text-sm">{feature}</span>
                    </div>
                  ))}
                  {product.unsupportedFeatures?.map((feature: string, idx: number) => (
                    <div key={`unsup-${idx}`} className="flex items-start gap-2 opacity-50">
                      <AlertCircle className="w-5 h-5 text-rose-500 shrink-0" />
                      <span className="text-neutral-400 text-sm line-through">{feature}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Add to Cart Actions */}
            <div className="flex flex-col gap-4 mt-2">
              {product.stockQuantity > 0 ? (
                <>
                  <div className="flex items-center gap-4">
                    <span className="text-sm font-bold text-neutral-400 uppercase tracking-wider">Adet</span>
                    <div className="flex items-center bg-neutral-900 border border-white/5 rounded-xl overflow-hidden">
                      <button
                        onClick={handleDecrement}
                        className="p-3 hover:bg-neutral-800 text-neutral-400 hover:text-white transition-colors cursor-pointer"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="w-12 text-center font-bold text-neutral-100">{quantity}</span>
                      <button
                        onClick={handleIncrement}
                        className="p-3 hover:bg-neutral-800 text-neutral-400 hover:text-white transition-colors cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="flex gap-3 mt-2">
                    <button
                      onClick={handleAddToCart}
                      disabled={adding}
                      className="flex-grow flex items-center justify-center gap-3 bg-cyan-400 hover:bg-cyan-300 disabled:bg-cyan-800/30 text-neutral-950 font-bold py-4 px-6 rounded-xl transition-all shadow-xl shadow-cyan-400/15 hover:shadow-cyan-400/25 cursor-pointer"
                    >
                      <ShoppingCart className="w-5 h-5" />
                      <span>{adding ? 'Sepete Ekleniyor...' : 'Sepete Ekle'}</span>
                    </button>
                    <button
                      onClick={() => {
                        if (!token) {
                          navigate('/login', { state: { from: { pathname: location.pathname } } });
                          return;
                        }
                        toggleWishlist(product.id);
                      }}
                      className={`flex items-center justify-center p-4 rounded-xl border transition-all cursor-pointer ${isWished ? 'bg-cyan-500/10 border-cyan-500/40' : 'bg-neutral-900 border-white/5 hover:bg-neutral-800'}`}
                      title="İstek Listesine Ekle"
                    >
                      <Heart className={`w-6 h-6 transition-colors ${isWished ? 'fill-cyan-400 text-cyan-400' : 'text-neutral-400'}`} />
                    </button>
                  </div>

                  {/* License Duration & Activation Info */}
                  <div className="bg-cyan-500/5 border border-cyan-500/15 rounded-xl p-3.5 flex items-start gap-3 text-xs text-cyan-300 mt-2">
                    <AlertCircle className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5 animate-pulse" />
                    <div className="flex flex-col gap-0.5">
                      <span className="font-bold text-neutral-200">Lisans Bilgisi</span>
                      <span>Bu ürün <span className="font-extrabold text-white">{product.licenseDurationMonths || 12} ay</span> kullanım lisansı içerir.</span>
                      <span className="text-neutral-400 font-medium">Lisans süreniz, satın alma işleminden <span className="text-cyan-400 font-bold">24 saat sonra</span> otomatik olarak başlatılacaktır.</span>
                    </div>
                  </div>
                </>
              ) : (
                <div className="flex gap-3 mt-2">
                  <button
                    disabled
                    className="flex-grow bg-neutral-800 text-neutral-500 font-bold py-4 px-6 rounded-xl cursor-not-allowed border border-white/5"
                  >
                    Stokta Yok
                  </button>
                  <button
                    onClick={() => {
                      if (!token) {
                        navigate('/login', { state: { from: { pathname: location.pathname } } });
                        return;
                      }
                      toggleWishlist(product.id);
                    }}
                    className={`flex items-center justify-center p-4 rounded-xl border transition-all cursor-pointer ${isWished ? 'bg-cyan-500/10 border-cyan-500/40' : 'bg-neutral-900 border-white/5 hover:bg-neutral-800'}`}
                    title="İstek Listesine Ekle"
                  >
                    <Heart className={`w-6 h-6 transition-colors ${isWished ? 'fill-cyan-400 text-cyan-400' : 'text-neutral-400'}`} />
                  </button>
                </div>
              )}
            </div>

            {/* Notification Banner */}
            {notification && (
              <div className={`p-4 rounded-xl flex items-start gap-3 text-sm mt-2 border ${
                notification.type === 'success' 
                  ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' 
                  : 'bg-rose-500/10 border-rose-500/20 text-rose-400'
              }`}>
                {notification.type === 'success' ? (
                  <CheckCircle className="w-5 h-5 flex-shrink-0" />
                ) : (
                  <AlertCircle className="w-5 h-5 flex-shrink-0" />
                )}
                <span>{notification.message}</span>
              </div>
            )}

          </div>

        </div>
      </div>
    </div>
  );
};
