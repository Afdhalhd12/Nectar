import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, User as UserIcon, Menu, X, ChevronDown, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';

export const Navbar = () => {
  const { user, logout, isAuthenticated, isAdmin } = useAuth();
  const { itemsCount, setCartOpen } = useCart();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    setProfileDropdownOpen(false);
    navigate('/');
  };

  return (
    <nav className="fixed top-0 left-0 w-full z-40 glass-nav border-b border-white/20 transition-all duration-300">
      <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 interactive">
          <span className="text-2xl font-bold tracking-tight font-heading text-brand-dark flex items-center gap-1">
            <span className="text-3xl">🍹</span>
            NECTAR
          </span>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center gap-8">
          <Link to="/" className="text-sm font-semibold tracking-wide hover:text-brand-peach transition-colors font-heading text-brand-dark uppercase">
            Home
          </Link>
          <Link to="/shop" className="text-sm font-semibold tracking-wide hover:text-brand-peach transition-colors font-heading text-brand-dark uppercase">
            Shop
          </Link>
        </div>

        {/* Right Action Icons */}
        <div className="hidden md:flex items-center gap-6">
          {/* Auth Controls */}
          {isAuthenticated ? (
            <div className="relative">
              <button
                onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                className="flex items-center gap-1.5 text-sm font-semibold text-brand-dark hover:text-brand-peach transition-colors uppercase font-heading"
              >
                <UserIcon size={18} />
                Hi, {user.name.split(' ')[0]}
                <ChevronDown size={14} className={`transform transition-transform ${profileDropdownOpen ? 'rotate-180' : ''}`} />
              </button>

              {profileDropdownOpen && (
                <div className="absolute right-0 mt-3 w-52 bg-white rounded-2xl shadow-xl py-2 border border-brand-clay-dark overflow-hidden transition-all">
                  <Link
                    to="/dashboard"
                    onClick={() => setProfileDropdownOpen(false)}
                    className="block px-4 py-2.5 text-sm hover:bg-brand-clay-bg transition-colors text-brand-dark"
                  >
                    User Dashboard
                  </Link>
                  {isAdmin && (
                    <Link
                      to="/admin"
                      onClick={() => setProfileDropdownOpen(false)}
                      className="block px-4 py-2.5 text-sm hover:bg-brand-clay-bg transition-colors text-brand-mint font-semibold"
                    >
                      Admin Dashboard
                    </Link>
                  )}
                  <hr className="border-brand-clay-dark" />
                  <button
                    onClick={handleLogout}
                    className="w-full text-left flex items-center gap-2 px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 transition-colors"
                  >
                    <LogOut size={16} />
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link
              to="/login"
              className="flex items-center gap-1 text-sm font-semibold text-brand-dark hover:text-brand-peach transition-colors uppercase font-heading"
            >
              <UserIcon size={18} />
              Login
            </Link>
          )}

          {/* Cart Trigger */}
          <button
            onClick={() => setCartOpen(true)}
            className="relative flex items-center justify-center w-10 h-10 rounded-full bg-brand-dark text-white hover:scale-105 active:scale-95 transition-transform"
          >
            <ShoppingBag size={18} />
            {itemsCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 bg-brand-peach text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center border-2 border-white animate-bounce-slow">
                {itemsCount}
              </span>
            )}
          </button>
        </div>

        {/* Mobile Menu Actions */}
        <div className="md:hidden flex items-center gap-4">
          <button
            onClick={() => setCartOpen(true)}
            className="relative flex items-center justify-center w-10 h-10 rounded-full bg-brand-dark text-white"
          >
            <ShoppingBag size={18} />
            {itemsCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-brand-peach text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center border border-white">
                {itemsCount}
              </span>
            )}
          </button>
          
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="text-brand-dark hover:text-brand-peach transition-colors"
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer menu */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed top-20 left-0 w-full bg-brand-cream border-b border-brand-clay-dark py-6 px-8 z-35 flex flex-col gap-6 shadow-lg animate-fadeIn">
          <Link
            to="/"
            onClick={() => setMobileMenuOpen(false)}
            className="text-lg font-bold font-heading uppercase text-brand-dark hover:text-brand-peach transition-colors"
          >
            Home
          </Link>
          <Link
            to="/shop"
            onClick={() => setMobileMenuOpen(false)}
            className="text-lg font-bold font-heading uppercase text-brand-dark hover:text-brand-peach transition-colors"
          >
            Shop
          </Link>
          <hr className="border-brand-clay-dark" />
          {isAuthenticated ? (
            <>
              <Link
                to="/dashboard"
                onClick={() => setMobileMenuOpen(false)}
                className="text-md font-semibold text-brand-dark hover:text-brand-peach"
              >
                Dashboard
              </Link>
              {isAdmin && (
                <Link
                  to="/admin"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-md font-semibold text-brand-mint hover:text-brand-mint-dark"
                >
                  Admin Panel
                </Link>
              )}
              <button
                onClick={handleLogout}
                className="text-left text-md font-semibold text-red-500 hover:underline"
              >
                Sign Out
              </button>
            </>
          ) : (
            <Link
              to="/login"
              onClick={() => setMobileMenuOpen(false)}
              className="text-lg font-bold font-heading uppercase text-brand-dark hover:text-brand-peach transition-colors"
            >
              Login / Sign Up
            </Link>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;
