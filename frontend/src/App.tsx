import { BrowserRouter as Router, Routes, Route, useLocation, Link } from 'react-router-dom';
import { useEffect } from 'react';
import { AuthProvider } from './context/AuthContext';
import { WishlistProvider } from './context/WishlistContext';
import { Navbar } from './components/Navbar';
import { Home } from './pages/Home';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { ProductDetail } from './pages/ProductDetail';
import { Cart } from './pages/Cart';
import { Orders } from './pages/Orders';
import { PaymentSimulation } from './pages/PaymentSimulation';
import { AdminDashboard } from './pages/AdminDashboard';
import { SalesAgreement } from './pages/SalesAgreement';
import { PrivacyPolicy } from './pages/PrivacyPolicy';
import { Support } from './pages/Support';
import { Settings } from './pages/Settings';
import { Wishlist } from './pages/Wishlist';
import { About } from './pages/About';
import { MyProducts } from './pages/MyProducts';
import { ForgotPassword } from './pages/ForgotPassword';
import { ResetPassword } from './pages/ResetPassword';
import { ProtectedRoute } from './components/ProtectedRoute';
import { AdminRoute } from './components/AdminRoute';

// Scroll to top automatically when navigating to a new route
function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

function App() {
  return (
    <AuthProvider>
      <WishlistProvider>
        <Router>
          <ScrollToTop />
          <div className="min-h-screen bg-neutral-950 text-neutral-100 flex flex-col justify-between">
          <div>
            <Navbar />
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/products/:id" element={<ProductDetail />} />
              <Route path="/sales-agreement" element={<SalesAgreement />} />
              <Route path="/privacy-policy" element={<PrivacyPolicy />} />
              <Route path="/support" element={<Support />} />
              <Route path="/about" element={<About />} />
              <Route path="/contact" element={<Support />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/reset-password" element={<ResetPassword />} />

              {/* Protected Customer Routes */}
              <Route
                path="/cart"
                element={
                  <ProtectedRoute>
                    <Cart />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/wishlist"
                element={
                  <ProtectedRoute>
                    <Wishlist />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/orders"
                element={
                  <ProtectedRoute>
                    <Orders />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/my-products"
                element={
                  <ProtectedRoute>
                    <MyProducts />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/payment-simulation"
                element={
                  <ProtectedRoute>
                    <PaymentSimulation />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/settings"
                element={
                  <ProtectedRoute>
                    <Settings />
                  </ProtectedRoute>
                }
              />

              {/* Protected Admin Routes */}
              <Route
                path="/admin"
                element={
                  <AdminRoute>
                    <AdminDashboard />
                  </AdminRoute>
                }
              />
            </Routes>
          </div>

          {/* Premium footer */}
          <footer className="border-t border-white/5 py-8 mt-16 bg-neutral-950">
            <div className="max-w-6xl mx-auto px-6 md:px-12 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-neutral-500 font-semibold uppercase tracking-wider">
              <span>&copy; 2026 DevSoft Yazılım Mağazası. Tüm Hakları Saklıdır.</span>
              <div className="flex gap-6">
                <Link to="/sales-agreement" className="hover:text-neutral-300 transition-colors">Mesafeli Satış Sözleşmesi</Link>
                <Link to="/privacy-policy" className="hover:text-neutral-300 transition-colors">Gizlilik Politikası</Link>
                <Link to="/support" className="hover:text-neutral-300 transition-colors">Destek</Link>
              </div>
            </div>
          </footer>
        </div>
        </Router>
      </WishlistProvider>
    </AuthProvider>
  );
}

export default App;

