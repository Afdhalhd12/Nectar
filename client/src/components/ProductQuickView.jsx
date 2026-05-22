import React, { useEffect, useRef } from 'react';
import { X, ShoppingCart, Info, Sparkles } from 'lucide-react';
import gsap from 'gsap';
import { useCart } from '../context/CartContext.jsx';

export const ProductQuickView = ({ product, onClose }) => {
  const { addToCart, setCartOpen } = useCart();
  const modalRef = useRef(null);
  const backdropRef = useRef(null);

  useEffect(() => {
    if (product) {
      document.body.style.overflow = 'hidden';
      // Fade in backdrop
      gsap.to(backdropRef.current, {
        opacity: 1,
        duration: 0.3,
        ease: 'power2.out'
      });
      // Pop in modal content
      gsap.fromTo(
        modalRef.current,
        { scale: 0.85, opacity: 0 },
        { scale: 1, opacity: 1, duration: 0.4, ease: 'back.out(1.5)' }
      );
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [product]);

  if (!product) return null;

  const handleAdd = () => {
    addToCart(product, 1);
    setCartOpen(true);
    onClose();
  };

  const colorThemes = {
    peach: 'from-[#FFD8C9] to-[#FFAB8B]',
    mint: 'from-[#D4F3E0] to-[#9AE4B6]',
    lavender: 'from-[#EBE5FC] to-[#C9BAFA]',
    lemon: 'from-[#FFFCE0] to-[#F7EA9E]'
  };

  const gradient = colorThemes[product.themeColor] || colorThemes.peach;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        ref={backdropRef}
        onClick={onClose}
        className="fixed inset-0 bg-brand-dark/50 backdrop-blur-md opacity-0"
      />

      {/* Modal Card */}
      <div
        ref={modalRef}
        className="relative bg-brand-cream border border-brand-clay-dark w-full max-w-3xl rounded-4xl shadow-2xl overflow-hidden flex flex-col md:flex-row z-10 max-h-[90vh] md:max-h-none overflow-y-auto md:overflow-y-visible"
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-20 w-10 h-10 rounded-full bg-white border border-brand-clay-dark hover:bg-brand-clay-bg flex items-center justify-center transition-colors text-brand-dark"
        >
          <X size={18} />
        </button>

        {/* Left Side: Product Gradient Box */}
        <div className={`w-full md:w-1/2 p-12 flex items-center justify-center relative bg-gradient-to-tr ${gradient}`}>
          <div className="relative w-36 h-60 rounded-2xl shadow-2xl bg-gradient-to-b from-white via-neutral-100 to-neutral-200 border border-neutral-300 overflow-hidden flex flex-col justify-between py-5 items-center">
            <div className="absolute top-0 w-full h-3 bg-gradient-to-r from-neutral-300 via-neutral-200 to-neutral-400 border-b border-neutral-300" />
            <div className={`w-28 h-36 rounded-xl bg-gradient-to-tr ${gradient} flex flex-col items-center justify-center p-3 text-center border border-white/40 shadow-inner`}>
              <span className="text-[10px] uppercase font-bold tracking-widest text-brand-dark opacity-60">Nectar</span>
              <span className="text-sm font-extrabold font-heading text-brand-dark leading-tight mt-1">{product.name}</span>
            </div>
            <span className="text-[9px] tracking-widest font-extrabold uppercase text-neutral-400">12 FL OZ</span>
            <div className="absolute bottom-0 w-full h-2.5 bg-gradient-to-r from-neutral-400 via-neutral-300 to-neutral-500" />
          </div>
        </div>

        {/* Right Side: Product Details */}
        <div className="w-full md:w-1/2 p-8 flex flex-col justify-between">
          <div className="space-y-4">
            <div>
              <span className="text-xs uppercase font-extrabold tracking-widest text-brand-peach">
                {product.flavorProfile}
              </span>
              <h2 className="text-2xl font-bold font-heading text-brand-dark mt-1">
                {product.name}
              </h2>
            </div>

            <div className="flex items-baseline gap-2">
              {product.discountPrice > 0 ? (
                <>
                  <span className="text-2xl font-bold font-heading text-brand-dark">${product.discountPrice.toFixed(2)}</span>
                  <span className="text-sm line-through text-brand-dark/40">${product.price.toFixed(2)}</span>
                </>
              ) : (
                <span className="text-2xl font-bold font-heading text-brand-dark">${product.price.toFixed(2)}</span>
              )}
            </div>

            <p className="text-brand-dark/70 text-sm leading-relaxed">
              {product.description}
            </p>

            {/* Nutrition/Details Summary */}
            <div className="bg-white border border-brand-clay-dark/60 rounded-2xl p-4 flex gap-6 text-xs text-brand-dark/70">
              <div>
                <span className="block font-bold text-brand-dark">Calories</span>
                <span className="font-semibold text-neutral-500">{product.nutrition?.calories || 0} kcal</span>
              </div>
              <div className="border-l border-brand-clay-dark/60 pl-6">
                <span className="block font-bold text-brand-dark">Sugars</span>
                <span className="font-semibold text-neutral-500">{product.nutrition?.sugar || 0}g</span>
              </div>
              <div className="border-l border-brand-clay-dark/60 pl-6">
                <span className="block font-bold text-brand-dark">Carbs</span>
                <span className="font-semibold text-neutral-500">{product.nutrition?.carbs || 0}g</span>
              </div>
            </div>

            {/* Ingredients summary */}
            <div className="space-y-1">
              <span className="text-xs font-bold text-brand-dark uppercase tracking-wider block">Ingredients</span>
              <p className="text-neutral-500 text-xs leading-relaxed truncate-2-lines">
                {product.ingredients?.join(', ')}
              </p>
            </div>
          </div>

          <div className="mt-8 pt-4 border-t border-brand-clay-dark/60">
            <button
              onClick={handleAdd}
              className="w-full bg-brand-dark hover:bg-brand-peach text-white py-3.5 rounded-full font-bold font-heading text-sm uppercase tracking-widest flex items-center justify-center gap-2 transition-colors active:scale-98"
            >
              <ShoppingCart size={16} />
              Add to Basket
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductQuickView;
