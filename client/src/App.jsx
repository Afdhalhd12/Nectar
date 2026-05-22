import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';

// Contexts
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import { CartProvider } from './context/CartContext.jsx';

// Global UI Components
import { Navbar } from './components/Navbar.jsx';
import { Footer } from './components/Footer.jsx';
import { CartDrawer } from './components/CartDrawer.jsx';
import { Toast } from './components/Toast.jsx';
import { CustomCursor } from './components/CustomCursor.jsx';

// Pages
import { Home } from './pages/Home.jsx';
import { Shop } from './pages/Shop.jsx';
import { ProductDetails } from './pages/ProductDetails.jsx';
import { Cart } from './pages/Cart.jsx';
import { Checkout } from './pages/Checkout.jsx';
import { Login } from './pages/Login.jsx';
import { Register } from './pages/Register.jsx';
import { ForgotPassword } from './pages/ForgotPassword.jsx';
import { ResetPassword } from './pages/ResetPassword.jsx';
import { UserDashboard } from './pages/UserDashboard.jsx';
import { AdminDashboard } from './pages/AdminDashboard.jsx';

// ─── Scroll to top on every route change ──────────────────────────────────────
const ScrollToTop = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);
  return null;
};

// ─── Protected Route: requires authentication ──────────────────────────────────
const PrivateRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-brand-cream">
        <div className="flex flex-col items-center gap-4">
          <span className="text-5xl animate-bounce">🍹</span>
          <p className="text-xs font-extrabold uppercase tracking-widest text-brand-dark/40">
            Loading Nectar…
          </p>
        </div>
      </div>
    );
  }

  return isAuthenticated ? children : <Navigate to="/login" replace />;
};

// ─── Admin Route: requires admin role ─────────────────────────────────────────
const AdminRoute = ({ children }) => {
  const { isAuthenticated, isAdmin, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-brand-cream">
        <div className="flex flex-col items-center gap-4">
          <span className="text-5xl animate-bounce">🍹</span>
          <p className="text-xs font-extrabold uppercase tracking-widest text-brand-dark/40">
            Verifying access…
          </p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (!isAdmin) return <Navigate to="/" replace />;
  return children;
};

// ─── Layout Wrapper with Navbar + Footer ──────────────────────────────────────
const AppLayout = ({ children }) => (
  <div className="relative min-h-screen flex flex-col bg-brand-cream">
    <Navbar />
    <main className="flex-1">{children}</main>
    <Footer />
    <CartDrawer />
  </div>
);

// ─── Inner App (inside BrowserRouter so hooks work) ───────────────────────────
const InnerApp = () => {
  return (
    <>
      {/* Global floating UI */}
      <CustomCursor />
      <Toast />
      <ScrollToTop />

      <AppLayout>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Home />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/products/:slug" element={<ProductDetails />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password/:token" element={<ResetPassword />} />

          {/* Protected Routes */}
          <Route
            path="/checkout"
            element={
              <PrivateRoute>
                <Checkout />
              </PrivateRoute>
            }
          />
          <Route
            path="/dashboard"
            element={
              <PrivateRoute>
                <UserDashboard />
              </PrivateRoute>
            }
          />

          {/* Admin-only Routes */}
          <Route
            path="/admin"
            element={
              <AdminRoute>
                <AdminDashboard />
              </AdminRoute>
            }
          />

          {/* 404 Fallback */}
          <Route
            path="*"
            element={
              <div className="pt-32 pb-20 px-6 text-center space-y-6 min-h-[70vh] flex flex-col items-center justify-center">
                <span className="text-8xl">🍹</span>
                <span className="text-xs uppercase font-extrabold tracking-widest text-brand-peach">
                  404 — Page Not Found
                </span>
                <h1 className="text-4xl md:text-6xl font-black font-heading tracking-tight text-brand-dark">
                  LOST IN THE GARDEN?
                </h1>
                <p className="text-brand-dark/50 text-sm font-semibold max-w-xs mx-auto">
                  This page doesn't exist. Let's get you back to something refreshing.
                </p>
                <a
                  href="/"
                  className="inline-flex items-center gap-2 bg-brand-dark hover:bg-brand-peach text-white px-8 py-4 rounded-full font-bold font-heading text-xs uppercase tracking-widest transition-colors"
                >
                  Back to Home
                </a>
              </div>
            }
          />
        </Routes>
      </AppLayout>
    </>
  );
};

// ─── Root App with Providers ───────────────────────────────────────────────────
const App = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <InnerApp />
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;
