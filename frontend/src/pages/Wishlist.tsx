import React, { useEffect, useState } from 'react';
import { apiFetch } from '../utils/api';
import { ProductCard } from '../components/ProductCard';
import { useWishlist } from '../context/WishlistContext';
import { Heart, Loader } from 'lucide-react';
import { Link } from 'react-router-dom';

export const Wishlist: React.FC = () => {
  const { wishlistIds } = useWishlist();
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchWishlist = async () => {
      setLoading(true);
      try {
        const data = await apiFetch('/wishlists');
        // The API returns WishlistItems which have a nested Product object
        setProducts(data.map((item: any) => item.product));
      } catch (err: any) {
        setError('İstek listesi yüklenemedi.');
      } finally {
        setLoading(false);
      }
    };
    fetchWishlist();
  }, [wishlistIds]); // Re-fetch or we can just rely on the API. Since toggle updates the Context, we re-render here.

  return (
    <div className="max-w-7xl mx-auto px-6 md:px-12 py-16">
      <div className="flex items-center gap-4 mb-10 border-l-4 border-cyan-500 pl-4">
        <Heart className="w-8 h-8 text-cyan-400 fill-cyan-400" />
        <div>
          <h2 className="text-2xl md:text-3xl font-black text-neutral-100 m-0">İstek Listem</h2>
          <p className="text-sm text-neutral-400 mt-1">Beğendiğiniz ve daha sonra incelemek istediğiniz ürünler</p>
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-24 gap-4">
           <Loader className="w-12 h-12 text-cyan-500 animate-spin" />
           <span className="text-neutral-400 text-sm font-semibold">Yükleniyor...</span>
        </div>
      ) : error ? (
        <div className="glass p-8 rounded-2xl border border-rose-500/15 max-w-md mx-auto text-center">
          <span className="text-rose-400 font-semibold">{error}</span>
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-24 glass rounded-3xl border border-white/5 flex flex-col items-center gap-4">
          <Heart className="w-16 h-16 text-neutral-700" />
          <h3 className="text-xl font-bold text-neutral-300">İstek listeniz henüz boş</h3>
          <p className="text-neutral-500 max-w-sm mx-auto">Beğendiğiniz ürünlerdeki kalp ikonuna tıklayarak onları buraya ekleyebilirsiniz.</p>
          <Link to="/" className="mt-4 bg-cyan-600 hover:bg-cyan-500 text-white px-6 py-3 rounded-full text-sm font-semibold transition-all">
            Ürünleri Keşfet
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
};
