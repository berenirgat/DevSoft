import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ShoppingCart, LogOut, LayoutDashboard, User as UserIcon, LogIn, Menu, X, Package, Heart } from 'lucide-react';
import { useWishlist } from '../context/WishlistContext';
import { apiFetch } from '../utils/api';

export const Navbar: React.FC = () => {
  const { user, token, logout } = useAuth();
  const { wishlistIds } = useWishlist();
  const navigate = useNavigate();
  const location = useLocation();
  const [cartCount, setCartCount] = useState(0);
  const [isOpen, setIsOpen] = useState(false);

  // Poll or refresh cart count when token or location changes
  useEffect(() => {
    if (token && user) {
      apiFetch('/cart')
        .then((items) => {
          const count = items.reduce((acc: number, item: any) => acc + item.quantity, 0);
          setCartCount(count);
        })
        .catch((err) => console.error("Sepet adeti alınamadı", err));
    }
  }, [token, location, user]);

  const handleLogout = () => {
    logout();
    navigate('/');
    setIsOpen(false);
  };

  return (
    <nav className="sticky top-0 z-50 glass shadow-lg border-b border-white/5 py-4 px-6 md:px-12 flex justify-between items-center transition-all">
      <div className="flex flex-col gap-0.5">
        <Link to="/" className="flex items-center gap-2 text-xl font-bold tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-teal-300">
          <Package className="w-6 h-6 text-cyan-500" />
          <span>DEVSOFT</span>
        </Link>
        {user && (
          <div className="hidden md:flex items-center gap-2 text-[10px] font-semibold text-neutral-500 tracking-wider pl-8">
            <Link to="/about" className={`hover:text-cyan-400 transition-colors ${location.pathname === '/about' ? 'text-cyan-400' : 'text-neutral-400'}`}>
              Hakkımızda
            </Link>
            <span className="text-white/10">|</span>
            <Link to="/contact" className={`hover:text-cyan-400 transition-colors ${location.pathname === '/contact' ? 'text-cyan-400' : 'text-neutral-400'}`}>
              İletişim
            </Link>
          </div>
        )}
      </div>

      {/* Desktop Menu */}
      <div className="hidden md:flex items-center gap-6 font-medium bg-neutral-900/50 backdrop-blur-md border border-white/10 px-6 py-2.5 rounded-full shadow-lg">
        <Link to="/" className={`hover:text-cyan-400 transition-colors ${location.pathname === '/' ? 'text-cyan-400' : 'text-neutral-300'}`}>
          Ürünler
        </Link>

        {!user && (
          <>
            <Link to="/about" className={`hover:text-cyan-400 transition-colors ${location.pathname === '/about' ? 'text-cyan-400' : 'text-neutral-300'}`}>
              Hakkımızda
            </Link>
            <Link to="/contact" className={`hover:text-cyan-400 transition-colors ${location.pathname === '/contact' ? 'text-cyan-400' : 'text-neutral-300'}`}>
              İletişim
            </Link>
          </>
        )}

        {user && (
          <>
            <Link to="/orders" className={`hover:text-cyan-400 transition-colors ${location.pathname === '/orders' ? 'text-cyan-400' : 'text-neutral-300'}`}>
              Siparişlerim
            </Link>
            <Link to="/my-products" className={`hover:text-cyan-400 transition-colors ${location.pathname === '/my-products' ? 'text-cyan-400' : 'text-neutral-300'}`}>
              Ürünlerim
            </Link>
            <Link to="/wishlist" className={`relative flex items-center gap-2 hover:text-cyan-400 transition-colors ${location.pathname === '/wishlist' ? 'text-cyan-400' : 'text-neutral-300'}`}>
              <Heart className="w-5 h-5" />
              <span>Favorilerim</span>
              {wishlistIds.length > 0 && (
                <span className="absolute -top-2 -right-3 bg-cyan-600 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center animate-pulse">
                  {wishlistIds.length}
                </span>
              )}
            </Link>
            <Link to="/cart" className={`relative flex items-center gap-2 hover:text-cyan-400 transition-colors ${location.pathname === '/cart' ? 'text-cyan-400' : 'text-neutral-300'}`}>
              <ShoppingCart className="w-5 h-5" />
              <span>Sepetim</span>
              {cartCount > 0 && (
                <span className="absolute -top-2 -right-3 bg-cyan-600 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center animate-pulse">
                  {cartCount}
                </span>
              )}
            </Link>
          </>
        )}
      </div>

      <div className="hidden md:flex items-center gap-4">
        {token && user ? (
          <div className="flex items-center gap-6">
            {user.role === 'Admin' && (
              <Link to="/admin" className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border transition-all ${location.pathname.startsWith('/admin') ? 'bg-cyan-500/10 border-cyan-500/30 text-cyan-400' : 'border-white/10 text-neutral-300 hover:bg-white/5 hover:text-white'}`}>
                <LayoutDashboard className="w-4 h-4" />
                <span className="text-sm font-semibold">Admin Paneli</span>
              </Link>
            )}
            <Link to="/settings" className="flex items-center gap-1.5 text-neutral-300 hover:text-cyan-300 transition-colors group">
              <UserIcon className="w-3.5 h-3.5 text-cyan-400 group-hover:text-cyan-300 transition-colors" />
              <span className="text-xs font-semibold">{user.name}</span>
              <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
                {user.role === 'Admin' ? 'Yönetici' : 'Müşteri'}
              </span>
            </Link>
            <button onClick={handleLogout} className="flex items-center justify-center w-8 h-8 bg-neutral-900 hover:bg-neutral-800 border border-white/10 text-rose-500 hover:text-rose-400 rounded-lg transition-all cursor-pointer" title="Çıkış Yap">
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-3">
            <Link to="/login" className="flex items-center gap-2 hover:text-cyan-400 text-neutral-300 px-4 py-2 transition-colors">
              <LogIn className="w-4 h-4" />
              Giriş Yap
            </Link>
            <Link to="/register" className="bg-cyan-600 hover:bg-cyan-700 text-white px-5 py-2 rounded-lg font-semibold shadow-lg shadow-cyan-600/20 hover:shadow-cyan-600/30 transition-all">
              Kayıt Ol
            </Link>
          </div>
        )}
      </div>

      {/* Mobile Menu Toggle */}
      <button onClick={() => setIsOpen(!isOpen)} className="md:hidden text-neutral-300 hover:text-white">
        {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
      </button>

      {/* Mobile Dropdown Menu */}
      {isOpen && (
        <div className="absolute top-16 left-0 w-full glass shadow-2xl border-b border-white/5 py-6 px-8 flex flex-col gap-6 md:hidden">
          <Link to="/" onClick={() => setIsOpen(false)} className={`text-lg hover:text-cyan-400 ${location.pathname === '/' ? 'text-cyan-400' : 'text-neutral-300'}`}>
            Ürünler
          </Link>
          <Link to="/about" onClick={() => setIsOpen(false)} className={`text-lg hover:text-cyan-400 ${location.pathname === '/about' ? 'text-cyan-400' : 'text-neutral-300'}`}>
            Hakkımızda
          </Link>
          <Link to="/contact" onClick={() => setIsOpen(false)} className={`text-lg hover:text-cyan-400 ${location.pathname === '/contact' ? 'text-cyan-400' : 'text-neutral-300'}`}>
            İletişim
          </Link>
          {user?.role === 'Admin' && (
            <Link to="/admin" onClick={() => setIsOpen(false)} className={`text-lg flex items-center gap-2 hover:text-cyan-400 ${location.pathname.startsWith('/admin') ? 'text-cyan-400' : 'text-neutral-300'}`}>
              <LayoutDashboard className="w-5 h-5" />
              Admin Panel
            </Link>
          )}
          {user && (
            <>
              <Link to="/orders" onClick={() => setIsOpen(false)} className={`text-lg hover:text-cyan-400 ${location.pathname === '/orders' ? 'text-cyan-400' : 'text-neutral-300'}`}>
                Siparişlerim
              </Link>
              <Link to="/my-products" onClick={() => setIsOpen(false)} className={`text-lg hover:text-cyan-400 ${location.pathname === '/my-products' ? 'text-cyan-400' : 'text-neutral-300'}`}>
                Ürünlerim
              </Link>
              <Link to="/wishlist" onClick={() => setIsOpen(false)} className="flex items-center gap-2 text-neutral-300 hover:text-cyan-300 transition-colors group">
                <Heart className="w-4 h-4 group-hover:text-cyan-400" />
                <span className="text-sm font-semibold">İstek Listem</span>
                {wishlistIds.length > 0 && (
                  <span className="bg-cyan-500/20 text-cyan-400 text-[10px] px-2 py-0.5 rounded-full ml-auto">
                    {wishlistIds.length} Ürün
                  </span>
                )}
              </Link>
              <Link to="/cart" onClick={() => setIsOpen(false)} className="flex items-center gap-2 text-neutral-300 hover:text-cyan-300 transition-colors group">
                <ShoppingCart className="w-4 h-4 group-hover:text-cyan-400" />
                <span className="text-sm font-semibold">Sepetim</span>
                {cartCount > 0 && (
                  <span className="bg-cyan-500/20 text-cyan-400 text-[10px] px-2 py-0.5 rounded-full ml-auto">
                    {cartCount} Ürün
                  </span>
                )}
              </Link>
            </>
          )}

          <div className="h-px bg-white/5 my-2"></div>

          {token && user ? (
            <div className="flex flex-col gap-4">
              <Link to="/settings" onClick={() => setIsOpen(false)} className="flex items-center gap-1.5 text-neutral-300 hover:text-cyan-300 transition-colors group">
                <UserIcon className="w-3.5 h-3.5 text-cyan-400 group-hover:text-cyan-300 transition-colors" />
                <span className="text-xs font-semibold">{user.name}</span>
                <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
                  {user.role === 'Admin' ? 'Yönetici' : 'Müşteri'}
                </span>
              </Link>
              <button onClick={handleLogout} className="flex items-center justify-center w-full bg-neutral-900 border border-white/10 hover:bg-neutral-800 text-rose-500 px-4 py-2.5 rounded-lg transition-all cursor-pointer" title="Çıkış Yap">
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              <Link to="/login" onClick={() => setIsOpen(false)} className="flex items-center justify-center gap-2 border border-white/10 hover:bg-white/5 text-neutral-300 px-4 py-2.5 rounded-lg transition-colors">
                <LogIn className="w-4 h-4" />
                Giriş Yap
              </Link>
              <Link to="/register" onClick={() => setIsOpen(false)} className="flex items-center justify-center bg-cyan-600 hover:bg-cyan-700 text-white px-5 py-2.5 rounded-lg font-semibold shadow-lg shadow-cyan-600/20 transition-all">
                Kayıt Ol
              </Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
};
