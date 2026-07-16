import React, { useEffect, useState } from 'react';
import { apiFetch } from '../utils/api';
import { ProductCard } from '../components/ProductCard';
import { Terminal, Shield, RefreshCw, Search, Filter, Monitor } from 'lucide-react';

export const Home: React.FC = () => {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedPlatform, setSelectedPlatform] = useState<string | null>(null);
  const [categories, setCategories] = useState<string[]>([]);
  // To avoid refetching on every keystroke, we can do client-side filtering if we fetch all products, 
  // but let's do server-side filtering when search is submitted or category is clicked.
  const [debouncedSearch, setDebouncedSearch] = useState('');

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 500);
    return () => clearTimeout(handler);
  }, [searchQuery]);

  const fetchProducts = async (search?: string, cats?: string[], platform?: string | null) => {
    setLoading(true);
    setError('');
    try {
      let url = '/products';
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (cats && cats.length > 0) {
        cats.forEach(c => params.append('category', c));
      }
      if (platform) params.append('platform', platform);
      
      const queryStr = params.toString();
      if (queryStr) url += `?${queryStr}`;

      const data = await apiFetch(url);
      setProducts(data);

      // Populate categories only on initial load (when no filters applied)
      if (!search && (!cats || cats.length === 0) && data.length > 0) {
        const uniqueCategories = Array.from(new Set(data.map((p: any) => p.category).filter(Boolean))) as string[];
        setCategories(uniqueCategories);
      }
    } catch (err: any) {
      setError('Ürünler yüklenirken bir hata oluştu.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts(debouncedSearch, selectedCategories, selectedPlatform);
  }, [debouncedSearch, selectedCategories, selectedPlatform]);

  return (
    <div className="bg-neutral-950 min-h-screen text-neutral-100">
      
      {/* Hero Section */}
      <header className="relative py-20 px-6 md:px-12 flex flex-col items-center text-center overflow-hidden border-b border-white/5 bg-gradient-to-b from-cyan-950/20 to-transparent">
        
        {/* Glow Spheres */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-cyan-600/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute top-10 left-10 w-72 h-72 bg-teal-600/5 rounded-full blur-3xl pointer-events-none"></div>

        <div className="z-10 max-w-3xl flex flex-col items-center gap-4">
          <span className="text-xs uppercase tracking-widest font-black text-cyan-400 border border-cyan-500/20 px-3.5 py-1.5 rounded-full bg-cyan-500/10 backdrop-blur-md">
            Geliştirici Odaklı Yazılım Mağazası
          </span>
          <h1 className="text-4xl md:text-6xl font-black tracking-tight leading-none text-neutral-100">
            Geliştiriciler İçin <br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-teal-300">
              Premium Araçlar
            </span>
          </h1>
          <p className="text-neutral-400 md:text-lg max-w-xl leading-relaxed mt-2">
            İş akışınızı hızlandıracak, modern ve performanslı yazılım ürünlerini keşfedin. Shopier güvencesiyle satın alın.
          </p>

          {/* Quick Value Badges */}
          <div className="flex flex-wrap justify-center gap-6 mt-6 text-sm text-neutral-400 font-semibold">
            <span className="flex items-center gap-2">
              <Terminal className="w-4 h-4 text-cyan-400" /> Lisanslı Kod
            </span>
            <span className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-cyan-400" /> Güvenli Ödeme
            </span>
            <span className="flex items-center gap-2">
              <RefreshCw className="w-4 h-4 text-cyan-400" /> 24 Saatte Aktivasyon
            </span>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-6 md:px-12 py-16">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-6">
          <div className="border-l-4 border-cyan-500 pl-4">
            <h2 className="text-2xl md:text-3xl font-black text-neutral-100 m-0">Tüm Ürünler</h2>
            <p className="text-sm text-neutral-400 mt-1">İhtiyacınıza en uygun yazılım paketini seçin</p>
          </div>
          
          <div className="flex w-full md:w-auto items-center gap-4">
            <div className="relative w-full md:w-64 focus-within:md:w-96 transition-all duration-300 ease-out">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-neutral-500" />
              </div>
              <input
                type="text"
                className="w-full bg-neutral-900 border border-white/10 rounded-xl py-2 pl-10 pr-4 focus:outline-none focus:border-cyan-500/50 focus:bg-neutral-800 text-sm text-white placeholder-neutral-500 transition-all duration-300 shadow-none focus:shadow-lg focus:shadow-cyan-900/20"
                placeholder="Ürün veya etiket ara..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>
        </div>

        {categories.length > 0 && (
          <div className="flex items-center gap-3 mb-4 overflow-x-auto pb-2 scrollbar-hide">
            <div className="flex items-center gap-2 text-neutral-500 font-semibold mr-2 shrink-0">
              <Filter className="w-4 h-4" />
              <span className="text-sm">Kategoriler:</span>
            </div>
            <button
              onClick={() => setSelectedCategories([])}
              className={`px-4 py-1.5 rounded-full text-sm font-semibold transition-all whitespace-nowrap shrink-0 ${
                selectedCategories.length === 0
                  ? 'bg-cyan-500 text-white shadow-lg shadow-cyan-500/20'
                  : 'bg-neutral-900 text-neutral-400 border border-white/5 hover:bg-neutral-800'
              }`}
            >
              Tümü
            </button>
            {categories.map((cat) => {
              const isSelected = selectedCategories.includes(cat);
              return (
                <button
                  key={cat}
                  onClick={() => {
                    setSelectedCategories(prev =>
                      isSelected ? prev.filter(c => c !== cat) : [...prev, cat]
                    );
                  }}
                  className={`px-4 py-1.5 rounded-full text-sm font-semibold transition-all whitespace-nowrap shrink-0 ${
                    isSelected
                      ? 'bg-cyan-500 text-white shadow-lg shadow-cyan-500/20'
                      : 'bg-neutral-900 text-neutral-400 border border-white/5 hover:bg-neutral-800'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        )}

        <div className="flex items-center gap-3 mb-8 overflow-x-auto pb-2 scrollbar-hide">
          <div className="flex items-center gap-2 text-neutral-500 font-semibold mr-2 shrink-0">
            <Monitor className="w-4 h-4" />
            <span className="text-sm">Platform:</span>
          </div>
          <button
            onClick={() => setSelectedPlatform(null)}
            className={`px-4 py-1.5 rounded-full text-sm font-semibold transition-all whitespace-nowrap shrink-0 ${
              selectedPlatform === null
                ? 'bg-cyan-500 text-white shadow-lg shadow-cyan-500/20'
                : 'bg-neutral-900 text-neutral-400 border border-white/5 hover:bg-neutral-800'
            }`}
          >
            Tümü
          </button>
          {['Windows', 'Mac', 'Linux', 'Diğer'].map((plat) => (
            <button
              key={plat}
              onClick={() => setSelectedPlatform(plat)}
              className={`px-4 py-1.5 rounded-full text-sm font-semibold transition-all whitespace-nowrap shrink-0 ${
                selectedPlatform === plat
                  ? 'bg-cyan-500 text-white shadow-lg shadow-cyan-500/20'
                  : 'bg-neutral-900 text-neutral-400 border border-white/5 hover:bg-neutral-800'
              }`}
            >
              {plat}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 gap-4">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-cyan-500"></div>
            <span className="text-neutral-400 text-sm font-semibold">Ürünler Yükleniyor...</span>
          </div>
        ) : error ? (
          <div className="glass p-8 rounded-2xl border border-rose-500/15 max-w-md mx-auto text-center flex flex-col items-center gap-4">
            <span className="text-rose-400 font-semibold">{error}</span>
            <button
              onClick={() => fetchProducts()}
              className="bg-neutral-900 border border-white/5 hover:bg-neutral-800 text-neutral-200 px-5 py-2 rounded-xl transition-all cursor-pointer font-semibold"
            >
              Yeniden Dene
            </button>
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-neutral-500 text-lg">Şu anda satışta ürün bulunmuyor.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
};
