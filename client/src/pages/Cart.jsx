import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, Plus, Minus, ArrowRight, Ticket, Sparkles, ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext.jsx';

export const Cart = () => {
  const {
    cartItems,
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

  const [promoCode, setPromoCode] = useState('');
  const [promoError, setPromoError] = useState('');
  const [promoSuccess, setPromoSuccess] = useState('');
  const navigate = useNavigate();

  const handleApplyPromo = async (e) => {
    e.preventDefault();
    setPromoError('');
    setPromoSuccess('');
    if (!promoCode.trim()) return;

    const result = await applyCouponCode(promoCode);
    if (result.success) {
      setPromoSuccess(`Coupon "${result.coupon.code}" applied successfully!`);
      setPromoCode('');
    } else {
      setPromoError(result.message);
    }
  };

  return (
    <div className="pt-28 pb-20 px-6 max-w-7xl mx-auto">
      {/* Title */}
      <div className="mb-12">
        <span className="text-xs uppercase font-extrabold tracking-widest text-brand-peach">Overview</span>
        <h1 className="text-3xl md:text-5xl font-black font-heading tracking-tight text-brand-dark mt-1">
          YOUR BASKET
        </h1>
      </div>

      {cartItems.length === 0 ? (
        <div className="text-center py-20 bg-white border border-brand-clay-dark rounded-4xl max-w-2xl mx-auto p-8 space-y-4 shadow-xl">
          <span className="text-6xl">🛒</span>
          <h2 className="font-heading text-xl font-bold text-brand-dark">Your basket is empty</h2>
          <p className="text-sm text-brand-dark/50 max-w-sm mx-auto">Looks like you haven't selected any flavors yet. Head over to our catalog and browse.</p>
          <div className="pt-4">
            <Link
              to="/shop"
              className="px-8 py-4 bg-brand-dark hover:bg-brand-peach text-white font-bold font-heading text-xs uppercase tracking-widest rounded-full transition-colors"
            >
              Browse The Shop
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          {/* Items list */}
          <div className="lg:col-span-2 space-y-4">
            {cartItems.map((item) => {
              const activePrice = item.product.discountPrice && item.product.discountPrice < item.product.price
                ? item.product.discountPrice
                : item.product.price;
              
              const itemTheme = item.product.themeColor === 'peach' ? 'bg-brand-peach-light' : 
                                item.product.themeColor === 'mint' ? 'bg-brand-mint-light' :
                                item.product.themeColor === 'lavender' ? 'bg-brand-lavender-light' : 'bg-brand-lemon-light';

              return (
                <div key={item.product._id || item.product} className={`flex flex-col sm:flex-row items-center justify-between gap-6 p-6 rounded-4xl border border-brand-clay-dark/60 bg-white hover:shadow-lg transition-shadow`}>
                  {/* Left product info */}
                  <div className="flex items-center gap-4 w-full sm:w-auto">
                    <div className={`w-20 h-20 rounded-3xl border border-brand-clay-dark flex items-center justify-center flex-shrink-0 bg-gradient-to-tr ${itemTheme === 'bg-brand-peach-light' ? 'from-[#FFD8C9] to-[#FFAB8B]' : itemTheme === 'bg-brand-mint-light' ? 'from-[#D4F3E0] to-[#9AE4B6]' : itemTheme === 'bg-brand-lavender-light' ? 'from-[#EBE5FC] to-[#C9BAFA]' : 'from-[#FFFCE0] to-[#F7EA9E]'}`}>
                      <span className="text-3xl">🍹</span>
                    </div>
                    <div className="min-w-0">
                      <Link to={`/products/${item.product.slug}`} className="hover:underline">
                        <h3 className="font-heading font-black text-brand-dark truncate">{item.product.name}</h3>
                      </Link>
                      <span className="text-xs text-brand-dark/50 block font-semibold">{item.product.flavorProfile}</span>
                    </div>
                  </div>

                  {/* Quantity adjustments */}
                  <div className="flex items-center justify-between w-full sm:w-auto gap-8">
                    <div className="flex items-center border border-brand-clay-dark bg-brand-cream rounded-full overflow-hidden">
                      <button
                        onClick={() => updateQty(item.product._id || item.product, item.quantity - 1)}
                        className="px-3.5 py-2 text-brand-dark hover:bg-brand-clay-bg transition-colors"
                      >
                        <Minus size={12} />
                      </button>
                      <span className="px-3 font-bold font-heading text-brand-dark text-sm">{item.quantity}</span>
                      <button
                        onClick={() => updateQty(item.product._id || item.product, item.quantity + 1)}
                        className="px-3.5 py-2 text-brand-dark hover:bg-brand-clay-bg transition-colors"
                      >
                        <Plus size={12} />
                      </button>
                    </div>

                    <div className="flex items-center gap-4">
                      {/* Price */}
                      <span className="font-heading font-black text-brand-dark text-lg">
                        ${(activePrice * item.quantity).toFixed(2)}
                      </span>

                      {/* Remove */}
                      <button
                        onClick={() => removeFromCart(item.product._id || item.product)}
                        className="text-red-400 hover:text-red-600 transition-colors p-2"
                        title="Remove product"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Checkout Totals Summary */}
          <div className="bg-white border border-brand-clay-dark rounded-4xl p-8 space-y-6">
            <h3 className="font-heading font-bold text-lg text-brand-dark uppercase tracking-wide">
              Basket Summary
            </h3>

            {/* Promo code form */}
            {coupon ? (
              <div className="flex items-center justify-between bg-brand-mint-light/50 border border-brand-mint/20 rounded-2xl p-4 text-xs font-bold text-brand-mint">
                <div className="flex items-center gap-2">
                  <Sparkles size={16} />
                  <span>Promo Applied: {coupon.code}</span>
                </div>
                <button
                  onClick={removeCoupon}
                  className="text-red-500 hover:underline hover:text-red-700"
                >
                  Remove
                </button>
              </div>
            ) : (
              <form onSubmit={handleApplyPromo} className="flex gap-2">
                <div className="relative flex-1">
                  <Ticket size={14} className="absolute left-3.5 top-1/2 transform -translate-y-1/2 text-brand-dark/40" />
                  <input
                    type="text"
                    value={promoCode}
                    onChange={(e) => setPromoCode(e.target.value)}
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
            {promoError && <p className="text-red-500 text-xs font-semibold">{promoError}</p>}
            {promoSuccess && <p className="text-brand-mint text-xs font-semibold">{promoSuccess}</p>}

            {/* Pricing Details */}
            <div className="space-y-3 pb-6 border-b border-brand-clay-dark text-xs font-semibold text-brand-dark/70">
              <div className="flex justify-between">
                <span>Items Subtotal</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-brand-mint font-bold">
                  <span>Promo Discount</span>
                  <span>-${discountAmount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Estimated Shipping</span>
                <span>{shippingPrice === 0 ? 'FREE' : `$${shippingPrice.toFixed(2)}`}</span>
              </div>
              <div className="flex justify-between">
                <span>Sales Tax (8%)</span>
                <span>${tax.toFixed(2)}</span>
              </div>
            </div>

            {/* Total Price */}
            <div className="flex justify-between items-center py-2 text-brand-dark">
              <span className="text-sm font-bold font-heading uppercase">Total Price</span>
              <span className="text-3xl font-black font-heading">${totalPrice.toFixed(2)}</span>
            </div>

            <button
              onClick={() => navigate('/checkout')}
              className="w-full bg-brand-dark hover:bg-brand-peach text-white py-4.5 rounded-full font-bold font-heading text-sm uppercase tracking-widest transition-transform active:scale-98 flex items-center justify-center gap-2"
            >
              Checkout Now <ArrowRight size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Cart;
