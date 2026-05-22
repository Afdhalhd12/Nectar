import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, Trash2, Plus, Minus, Ticket, Sparkles } from 'lucide-react';
import gsap from 'gsap';
import { useCart } from '../context/CartContext.jsx';

export const CartDrawer = () => {
  const {
    cartItems,
    cartOpen,
    setCartOpen,
    removeFromCart,
    updateQty,
    subtotal,
    discountAmount,
    shippingPrice,
    tax,
    totalPrice,
    coupon,
    applyCouponCode,
    removeCoupon
  } = useCart();

  const [couponCode, setCouponCode] = useState('');
  const [couponError, setCouponError] = useState('');
  const [couponSuccess, setCouponSuccess] = useState('');
  const navigate = useNavigate();

  const drawerRef = useRef(null);
  const backdropRef = useRef(null);

  useEffect(() => {
    if (cartOpen) {
      document.body.style.overflow = 'hidden';
      // Fade in backdrop
      gsap.to(backdropRef.current, {
        opacity: 1,
        duration: 0.3,
        pointerEvents: 'auto',
        ease: 'power2.out'
      });
      // Slide in drawer
      gsap.to(drawerRef.current, {
        x: 0,
        duration: 0.4,
        ease: 'power3.out'
      });
    } else {
      document.body.style.overflow = '';
      // Fade out backdrop
      gsap.to(backdropRef.current, {
        opacity: 0,
        duration: 0.3,
        pointerEvents: 'none',
        ease: 'power2.in'
      });
      // Slide out drawer
      gsap.to(drawerRef.current, {
        x: '100%',
        duration: 0.4,
        ease: 'power3.in'
      });
    }
  }, [cartOpen]);

  const handleApplyCoupon = async (e) => {
    e.preventDefault();
    setCouponError('');
    setCouponSuccess('');
    if (!couponCode.trim()) return;

    const result = await applyCouponCode(couponCode);
    if (result.success) {
      setCouponSuccess(`Coupon "${result.coupon.code}" applied!`);
      setCouponCode('');
    } else {
      setCouponError(result.message);
    }
  };

  const handleCheckout = () => {
    setCartOpen(false);
    navigate('/checkout');
  };

  return (
    <>
      {/* Backdrop */}
      <div
        ref={backdropRef}
        onClick={() => setCartOpen(false)}
        className="fixed inset-0 bg-brand-dark/40 backdrop-blur-sm z-50 opacity-0 pointer-events-none"
      />

      {/* Drawer */}
      <div
        ref={drawerRef}
        className="fixed top-0 right-0 w-full sm:w-[480px] h-full bg-brand-cream border-l border-brand-clay-dark z-50 transform translate-x-full shadow-2xl flex flex-col justify-between"
      >
        {/* Header */}
        <div className="p-6 border-b border-brand-clay-dark flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xl font-bold font-heading text-brand-dark uppercase tracking-wide">
              Your Basket
            </span>
            <span className="bg-brand-peach/10 text-brand-peach text-xs font-extrabold px-2.5 py-1 rounded-full">
              {cartItems.reduce((acc, item) => acc + item.quantity, 0)} Items
            </span>
          </div>
          <button
            onClick={() => setCartOpen(false)}
            className="w-10 h-10 rounded-full border border-brand-clay-dark hover:bg-brand-clay-bg text-brand-dark transition-colors flex items-center justify-center"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content list */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {cartItems.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-8">
              <span className="text-5xl mb-4">🛒</span>
              <h3 className="font-heading text-lg font-bold text-brand-dark mb-2">Your basket is empty</h3>
              <p className="text-brand-dark/60 text-sm mb-6">Looks like you haven't added any flavor to your cart yet.</p>
              <button
                onClick={() => {
                  setCartOpen(false);
                  navigate('/shop');
                }}
                className="bg-brand-dark hover:bg-brand-peach hover:text-white text-white text-xs font-bold uppercase tracking-wider px-6 py-3 rounded-full transition-colors"
              >
                Shop Flavors
              </button>
            </div>
          ) : (
            cartItems.map((item) => {
              const activePrice = item.product.discountPrice && item.product.discountPrice < item.product.price
                ? item.product.discountPrice
                : item.product.price;
              
              const itemTheme = item.product.themeColor === 'peach' ? 'bg-brand-peach-light' : 
                                item.product.themeColor === 'mint' ? 'bg-brand-mint-light' :
                                item.product.themeColor === 'lavender' ? 'bg-brand-lavender-light' : 'bg-brand-lemon-light';

              return (
                <div key={item.product._id || item.product} className={`flex items-center gap-4 p-4 rounded-3xl border border-brand-clay-dark/60 ${itemTheme}`}>
                  {/* Image Can Mock */}
                  <div className="w-16 h-16 rounded-2xl bg-white border border-brand-clay-dark flex items-center justify-center flex-shrink-0">
                    <span className="text-2xl">🍹</span>
                  </div>

                  {/* Info details */}
                  <div className="flex-1 min-w-0">
                    <h4 className="font-heading text-sm font-bold text-brand-dark truncate">{item.product.name}</h4>
                    <span className="text-xs text-brand-dark/50 block mb-2">{item.product.flavorProfile}</span>
                    
                    <div className="flex items-center justify-between">
                      {/* Quantity Toggles */}
                      <div className="flex items-center border border-brand-clay-dark bg-white rounded-full overflow-hidden">
                        <button
                          onClick={() => updateQty(item.product._id || item.product, item.quantity - 1)}
                          className="px-2.5 py-1 text-brand-dark hover:bg-brand-clay-bg transition-colors"
                        >
                          <Minus size={12} />
                        </button>
                        <span className="px-2 text-xs font-bold font-heading text-brand-dark">{item.quantity}</span>
                        <button
                          onClick={() => updateQty(item.product._id || item.product, item.quantity + 1)}
                          className="px-2.5 py-1 text-brand-dark hover:bg-brand-clay-bg transition-colors"
                        >
                          <Plus size={12} />
                        </button>
                      </div>

                      {/* Item Total */}
                      <span className="text-sm font-bold font-heading text-brand-dark">
                        ${(activePrice * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  </div>

                  {/* Delete Item */}
                  <button
                    onClick={() => removeFromCart(item.product._id || item.product)}
                    className="text-red-400 hover:text-red-600 transition-colors p-1.5"
                    title="Remove item"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              );
            })
          )}
        </div>

        {/* Footer Summary */}
        {cartItems.length > 0 && (
          <div className="p-6 bg-white border-t border-brand-clay-dark space-y-4">
            {/* Promo Codes */}
            {coupon ? (
              <div className="flex items-center justify-between bg-brand-mint-light/50 border border-brand-mint/20 rounded-2xl p-3 text-xs font-bold text-brand-mint">
                <div className="flex items-center gap-1.5">
                  <Sparkles size={14} />
                  <span>Promo Code applied: {coupon.code}</span>
                </div>
                <button
                  onClick={removeCoupon}
                  className="text-red-500 hover:underline hover:text-red-700"
                >
                  Remove
                </button>
              </div>
            ) : (
              <form onSubmit={handleApplyCoupon} className="flex gap-2">
                <div className="relative flex-1">
                  <Ticket size={14} className="absolute left-3.5 top-1/2 transform -translate-y-1/2 text-brand-dark/40" />
                  <input
                    type="text"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value)}
                    placeholder="PROMO CODE"
                    className="w-full pl-9 pr-4 py-2.5 text-xs font-bold tracking-wider rounded-full border border-brand-clay-dark focus:outline-none focus:border-brand-peach uppercase bg-brand-cream"
                  />
                </div>
                <button
                  type="submit"
                  className="bg-brand-dark hover:bg-brand-peach hover:text-white text-white text-xs font-bold uppercase tracking-wider px-5 py-2.5 rounded-full transition-colors"
                >
                  Apply
                </button>
              </form>
            )}
            {couponError && <p className="text-red-500 text-xs font-semibold">{couponError}</p>}
            {couponSuccess && <p className="text-brand-mint text-xs font-semibold">{couponSuccess}</p>}

            {/* Calculations breakdown */}
            <div className="space-y-2 border-b border-brand-clay-dark/40 pb-4 text-xs font-semibold text-brand-dark/70">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-brand-mint">
                  <span>Discount</span>
                  <span>-${discountAmount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Shipping</span>
                <span>{shippingPrice === 0 ? 'FREE' : `$${shippingPrice.toFixed(2)}`}</span>
              </div>
              <div className="flex justify-between">
                <span>Est. Sales Tax (8%)</span>
                <span>${tax.toFixed(2)}</span>
              </div>
            </div>

            {/* Total price & trigger */}
            <div className="flex items-center justify-between text-brand-dark py-2">
              <span className="text-sm font-bold font-heading uppercase">Total</span>
              <span className="text-2xl font-bold font-heading">${totalPrice.toFixed(2)}</span>
            </div>

            <button
              onClick={handleCheckout}
              className="w-full bg-brand-dark hover:bg-brand-peach text-white py-4 rounded-full font-bold font-heading text-sm uppercase tracking-widest transition-transform active:scale-98"
            >
              Checkout Now
            </button>
          </div>
        )}
      </div>
    </>
  );
};

export default CartDrawer;
