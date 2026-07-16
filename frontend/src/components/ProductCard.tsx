import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Heart, ShoppingCart, Check } from 'lucide-react';
import { getMediaUrl, apiFetch } from '../utils/api';
import { useWishlist } from '../context/WishlistContext';
import { useAuth } from '../context/AuthContext';

interface ProductCardProps {
  product: {
    id: number;
    title: string;
    description: string;
    price: number;
    category?: string;
    media: any[];
    stockQuantity: number;
  };
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { wishlistIds, toggleWishlist } = useWishlist();
  const { token } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);

  const isWished = wishlistIds.includes(product.id);

  const rawImage = product.media?.find((m) => m.isMain)?.filePath || product.media?.[0]?.filePath;
  const mainImage = rawImage ? getMediaUrl(rawImage) : 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=800&q=80';
  
  const handleAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!token) {
      navigate('/login', { state: { from: { pathname: location.pathname } } });
      return;
    }

    setAdding(true);
    try {
      await apiFetch('/cart', {
        method: 'POST',
        body: JSON.stringify({
          productId: product.id,
          quantity: 1
        })
      });
      setAdded(true);
      setTimeout(() => setAdded(false), 2000);
      // Trigger Navbar badge count update
      navigate('.', { replace: true });
    } catch (err) {
      console.error(err);
      alert('Sepete eklenirken bir hata oluştu.');
    } finally {
      setAdding(false);
    }
  };

  return (
    <div className="bg-neutral-900 rounded-3xl overflow-hidden border border-white/5 relative group transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_10px_40px_rgba(8,145,178,0.15)] flex flex-col h-full">
      {/* Image Container */}
      <div className="relative h-56 w-full overflow-hidden bg-neutral-950">
        <img 
          src={mainImage} 
          alt={product.title} 
          className="w-full h-full object-cover opacity-80 transition-transform duration-700 group-hover:scale-105"
        />
        {/* Soft gradient to blend image into background */}
        <div className="absolute inset-0 bg-gradient-to-t from-neutral-900 via-neutral-900/40 to-transparent"></div>
        
        {/* Stok Badge */}
        {product.stockQuantity > 0 ? (
          <span className="absolute top-5 right-5 bg-black/30 backdrop-blur-md border border-white/10 text-neutral-300 text-[10px] font-bold px-3.5 py-1.5 rounded-full tracking-wide">
            Stokta Var
          </span>
        ) : (
          <span className="absolute top-5 right-5 bg-rose-500/80 backdrop-blur-md text-white text-[10px] font-bold px-3.5 py-1.5 rounded-full tracking-wide">
            Tükendi
          </span>
        )}

        {/* Wishlist Button */}
        <button 
          onClick={(e) => { 
            e.preventDefault(); 
            e.stopPropagation(); 
            if (!token) {
              navigate('/login', { state: { from: { pathname: location.pathname } } });
              return;
            }
            toggleWishlist(product.id); 
          }}
          className={`absolute top-5 left-5 p-2 rounded-full backdrop-blur-md border transition-all ${isWished ? 'bg-cyan-500/20 border-cyan-500/50' : 'bg-black/30 border-white/10 hover:bg-black/50'}`}
        >
          <Heart className={`w-4 h-4 transition-colors ${isWished ? 'fill-cyan-400 text-cyan-400' : 'text-neutral-300'}`} />
        </button>
      </div>

      {/* Content Container */}
      <div className="p-6 md:p-8 flex flex-col flex-grow relative z-10 -mt-6">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-cyan-400 text-[10px] font-bold tracking-widest uppercase">
            DEVSOFT
          </span>
          {product.category && (
            <span className="text-neutral-400 text-[10px] font-bold tracking-widest uppercase border border-neutral-700 px-2 py-0.5 rounded-full">
              {product.category}
            </span>
          )}
        </div>
        <h3 className="text-2xl font-bold text-white mb-2 leading-tight">
          {product.title}
        </h3>
        <p className="text-neutral-400 text-sm line-clamp-2 mb-8 flex-grow">
          {product.description}
        </p>

        <div className="flex items-center justify-between mt-auto pb-4 border-b border-white/5">
          <span className="text-xs font-bold uppercase tracking-wider text-neutral-500">Fiyat</span>
          <span className="text-xl font-black text-cyan-300">
            ₺{product.price.toLocaleString('tr-TR', { minimumFractionDigits: 2 })}
          </span>
        </div>

        <div className="flex gap-2.5 mt-4">
          <Link
            to={`/products/${product.id}`}
            className="flex-1 text-center bg-neutral-800 hover:bg-neutral-700 text-neutral-200 border border-white/10 px-3 py-2.5 rounded-xl text-xs font-bold transition-all"
          >
            Detayları Gör
          </Link>
          <button
            onClick={handleAddToCart}
            disabled={product.stockQuantity <= 0 || adding}
            className={`flex-1 ${added ? 'bg-emerald-600 hover:bg-emerald-500 text-white' : 'bg-cyan-400 hover:bg-cyan-300 text-neutral-950'} disabled:bg-neutral-800/30 disabled:text-neutral-500 font-bold px-3 py-2.5 rounded-xl text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-lg`}
          >
            {added ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>Eklendi!</span>
              </>
            ) : (
              <>
                <ShoppingCart className="w-3.5 h-3.5" />
                <span>{adding ? 'Ekleniyor...' : 'Sepete Ekle'}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
