import React from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCart, Eye } from 'lucide-react';
import { useCart } from '../context/CartContext.jsx';

export const ProductCard = ({ product, onQuickView }) => {
  const { addToCart, setCartOpen } = useCart();

  // Pick color themes
  const colorThemes = {
    peach: {
      cardBg: 'bg-brand-peach-light border-brand-peach-bg',
      badge: 'bg-brand-peach text-white',
      button: 'bg-brand-peach hover:bg-brand-peach-dark text-white',
      accent: 'text-brand-peach',
      gradient: 'from-[#FFD8C9] to-[#FFAB8B]'
    },
    mint: {
      cardBg: 'bg-brand-mint-light border-brand-mint-bg',
      badge: 'bg-brand-mint text-white',
      button: 'bg-brand-mint hover:bg-brand-mint-dark text-white',
      accent: 'text-brand-mint',
      gradient: 'from-[#D4F3E0] to-[#9AE4B6]'
    },
    lavender: {
      cardBg: 'bg-brand-lavender-light border-brand-lavender-bg',
      badge: 'bg-brand-lavender text-white',
      button: 'bg-brand-lavender hover:bg-brand-lavender-dark text-white',
      accent: 'text-brand-lavender',
      gradient: 'from-[#EBE5FC] to-[#C9BAFA]'
    },
    lemon: {
      cardBg: 'bg-brand-lemon-light border-brand-lemon-bg',
      badge: 'bg-brand-lemon text-brand-dark',
      button: 'bg-brand-lemon hover:bg-brand-lemon-dark text-brand-dark',
      accent: 'text-brand-lemon-dark',
      gradient: 'from-[#FFFCE0] to-[#F7EA9E]'
    }
  };

  const theme = colorThemes[product.themeColor] || colorThemes.peach;

  // Add item helper
  const handleAdd = (e) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(product, 1);
    setCartOpen(true);
  };

  const handleQuickView = (e) => {
    e.preventDefault();
    e.stopPropagation();
    onQuickView(product);
  };

  return (
    <div className={`group relative rounded-4xl border-2 p-6 transition-all duration-500 hover:-translate-y-2 hover:shadow-2xl ${theme.cardBg}`}>
      {/* Discount badge */}
      {product.discountPrice > 0 && (
        <span className={`absolute top-4 left-4 text-xs font-bold px-3 py-1.5 rounded-full ${theme.badge}`}>
          Sale
        </span>
      )}

      {/* Floating Can Mock Container */}
      <Link to={`/products/${product.slug}`} className="block relative w-full aspect-square mb-6 overflow-hidden rounded-3xl">
        <div className={`absolute inset-0 bg-gradient-to-br ${theme.gradient} opacity-40 rounded-3xl transition-transform duration-700 group-hover:scale-105`} />
        
        {/* Render a beautiful custom CSS can or fall back if image doesn't exist */}
        <div className="absolute inset-0 flex items-center justify-center p-8 transition-transform duration-500 group-hover:scale-110">
          <div className="relative w-28 h-48 rounded-2xl shadow-xl bg-gradient-to-b from-white via-neutral-100 to-neutral-200 border border-neutral-300 overflow-hidden flex flex-col justify-between py-4 items-center">
            {/* Can Top Rim */}
            <div className="absolute top-0 w-full h-2.5 bg-gradient-to-r from-neutral-300 via-neutral-200 to-neutral-400 border-b border-neutral-300" />
            
            {/* Flavor Label Badge */}
            <div className={`w-20 h-28 rounded-xl bg-gradient-to-tr ${theme.gradient} flex flex-col items-center justify-center p-2 text-center border border-white/40 shadow-inner`}>
              <span className="text-[10px] uppercase font-bold tracking-widest text-brand-dark opacity-60">Nectar</span>
              <span className="text-[11px] font-extrabold font-heading text-brand-dark leading-tight mt-1">{product.name.split(' ')[0]}</span>
              <span className="text-[8px] uppercase tracking-wider text-brand-dark font-medium mt-1">{product.themeColor} fizz</span>
            </div>

            {/* Bottom Details */}
            <span className="text-[8px] tracking-widest font-extrabold uppercase text-neutral-400">12 FL OZ</span>
            
            {/* Can Bottom Rim */}
            <div className="absolute bottom-0 w-full h-2 bg-gradient-to-r from-neutral-400 via-neutral-300 to-neutral-500" />
          </div>
        </div>

        {/* Action icons display on hover */}
        <div className="absolute inset-0 bg-brand-dark/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-3">
          <button
            onClick={handleQuickView}
            className="w-12 h-12 rounded-full bg-white text-brand-dark hover:bg-brand-peach hover:text-white transition-colors flex items-center justify-center shadow-lg transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300"
            title="Quick View"
          >
            <Eye size={20} />
          </button>
          <button
            onClick={handleAdd}
            className="w-12 h-12 rounded-full bg-white text-brand-dark hover:bg-brand-peach hover:text-white transition-colors flex items-center justify-center shadow-lg transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300 delay-75"
            title="Add to Cart"
          >
            <ShoppingCart size={20} />
          </button>
        </div>
      </Link>

      {/* Info details */}
      <div>
        <div className="flex justify-between items-start mb-2">
          <Link to={`/products/${product.slug}`} className="hover:underline">
            <h3 className="font-heading text-lg font-bold text-brand-dark leading-tight">{product.name}</h3>
          </Link>
          <span className="text-xs uppercase font-extrabold tracking-wider text-brand-dark/40 px-2 py-0.5 bg-white/40 rounded border border-white/20">
            {product.themeColor}
          </span>
        </div>
        <p className="text-brand-dark/60 text-xs mb-4 line-clamp-2 min-h-[32px]">{product.shortDescription || product.description}</p>
        
        <div className="flex items-center justify-between mt-auto">
          <div className="flex items-baseline gap-1.5">
            {product.discountPrice > 0 ? (
              <>
                <span className="text-xl font-bold font-heading text-brand-dark">${product.discountPrice.toFixed(2)}</span>
                <span className="text-sm line-through text-brand-dark/40">${product.price.toFixed(2)}</span>
              </>
            ) : (
              <span className="text-xl font-bold font-heading text-brand-dark">${product.price.toFixed(2)}</span>
            )}
          </div>

          <button
            onClick={handleAdd}
            className={`flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider px-4 py-2.5 rounded-full transition-transform active:scale-95 ${theme.button}`}
          >
            Add
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
