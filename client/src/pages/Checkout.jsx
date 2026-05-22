import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ShieldCheck, Truck, CreditCard, Sparkles, CheckCircle2, ChevronRight } from 'lucide-react';
import confetti from 'canvas-confetti';
import axios from 'axios';
import { useCart } from '../context/CartContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export const Checkout = () => {
  const { cartItems, subtotal, discountAmount, shippingPrice, tax, totalPrice, triggerCheckout, clearCart, coupon } = useCart();
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // URL success params
  const sessionId = searchParams.get('session_id');
  const orderIdFromUrl = searchParams.get('order_id');

  // Page mode: form vs success confirmation
  const [isSuccessMode, setIsSuccessMode] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  // Form inputs
  const [street, setStreet] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [zipCode, setZipCode] = useState('');
  const [country, setCountry] = useState('USA');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Auto-fill user's default address if exists
  useEffect(() => {
    if (isAuthenticated && user?.addresses?.length > 0) {
      const defaultAddr = user.addresses.find((addr) => addr.isDefault) || user.addresses[0];
      setStreet(defaultAddr.street);
      setCity(defaultAddr.city);
      setState(defaultAddr.state);
      setZipCode(defaultAddr.zipCode);
      setCountry(defaultAddr.country);
    }
  }, [isAuthenticated, user]);

  // Handle Stripe Success Callback Check
  useEffect(() => {
    const handleSuccessCallback = async () => {
      if (sessionId && orderIdFromUrl) {
        setLoading(true);
        try {
          const { data } = await axios.post('/api/orders/confirm', {
            orderId: orderIdFromUrl,
            sessionId
          });
          setConfirmedOrder(data.order);
          setIsSuccessMode(true);
          clearCart();
          // Pop confetti
          confetti({ particleCount: 150, spread: 80, origin: { y: 0.6 } });
        } catch (err) {
          setError('Failed to confirm order payment. Contact support.');
        } finally {
          setLoading(false);
        }
      }
    };

    handleSuccessCallback();
  }, [sessionId, orderIdFromUrl]);

  // Process checkout click
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      window.showToast('Please login to complete your order!', 'info');
      navigate('/login?redirect=checkout');
      return;
    }

    if (cartItems.length === 0) {
      setError('Your cart is empty');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const shippingAddress = { street, city, state, zipCode, country };
      const response = await triggerCheckout(shippingAddress);

      if (response.url) {
        // Stripe redirect URL or Mock success redirect URL
        if (response.isMock) {
          // If it is mock, redirect client locally
          const mockConfirmUrl = response.url; // e.g. /checkout/success?session_id=...&order_id=...
          // We trigger confirmation endpoint
          const session = mockConfirmUrl.split('session_id=')[1].split('&')[0];
          const orderId = mockConfirmUrl.split('order_id=')[1];
          
          const { data } = await axios.post('/api/orders/confirm', {
            orderId,
            sessionId: session
          });

          setConfirmedOrder(data.order);
          setIsSuccessMode(true);
          clearCart();
          confetti({ particleCount: 150, spread: 80, origin: { y: 0.6 } });
        } else {
          // External Stripe redirect
          window.location.href = response.url;
        }
      }
    } catch (err) {
      setError(err.message || 'Payment initiation failed.');
    } finally {
      setLoading(false);
    }
  };

  if (isSuccessMode && confirmedOrder) {
    return (
      <div className="pt-28 pb-20 px-6 max-w-xl mx-auto text-center space-y-8">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-brand-mint-light text-brand-mint shadow-xl">
          <CheckCircle2 size={44} />
        </div>

        <div className="space-y-2">
          <span className="text-xs uppercase font-extrabold tracking-widest text-brand-peach">Payment Completed</span>
          <h1 className="text-3xl sm:text-4xl font-black font-heading tracking-tight text-brand-dark leading-none">
            THANK YOU FOR SIPPING!
          </h1>
          <p className="text-brand-dark/60 text-sm font-semibold max-w-sm mx-auto">
            Order #{confirmedOrder._id.substring(12).toUpperCase()} has been confirmed. A receipt was dispatched to {user.email}.
          </p>
        </div>

        {/* Order Details Receipt block */}
        <div className="bg-white border border-brand-clay-dark rounded-4xl p-6 text-left space-y-4">
          <h3 className="font-heading font-bold text-xs uppercase tracking-wider text-neutral-400">
            Delivery Summary
          </h3>
          <div className="text-xs text-brand-dark font-medium space-y-1.5 pb-4 border-b border-brand-clay-dark/40">
            <span className="block font-bold">{user.name}</span>
            <span>{confirmedOrder.shippingAddress?.street}</span>
            <span className="block">
              {confirmedOrder.shippingAddress?.city}, {confirmedOrder.shippingAddress?.state} {confirmedOrder.shippingAddress?.zipCode}
            </span>
          </div>

          <div className="space-y-3 pb-4 border-b border-brand-clay-dark/40">
            {confirmedOrder.orderItems?.map((item) => (
              <div key={item._id} className="flex justify-between items-center text-xs font-semibold">
                <span className="text-brand-dark">{item.name} <span className="text-brand-dark/40">x {item.quantity}</span></span>
                <span className="text-brand-dark">${(item.price * item.quantity).toFixed(2)}</span>
              </div>
            ))}
          </div>

          {/* Pricing totals */}
          <div className="space-y-1.5 text-xs font-semibold text-brand-dark/60">
            <div className="flex justify-between">
              <span>Items Total</span>
              <span>${confirmedOrder.itemsPrice?.toFixed(2)}</span>
            </div>
            {confirmedOrder.discountPrice > 0 && (
              <div className="flex justify-between text-brand-mint">
                <span>Discounts Applied</span>
                <span>-${confirmedOrder.discountPrice?.toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span>Shipping cost</span>
              <span>{confirmedOrder.shippingPrice === 0 ? 'FREE' : `$${confirmedOrder.shippingPrice?.toFixed(2)}`}</span>
            </div>
            <div className="flex justify-between font-bold text-brand-dark">
              <span>Grand Total</span>
              <span>${confirmedOrder.totalPrice?.toFixed(2)}</span>
            </div>
          </div>
        </div>

        <button
          onClick={() => navigate('/dashboard')}
          className="w-full bg-brand-dark hover:bg-brand-peach text-white py-4.5 rounded-full font-bold font-heading text-sm uppercase tracking-widest transition-transform active:scale-98"
        >
          Track in Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="pt-28 pb-20 px-6 max-w-7xl mx-auto">
      {/* Title */}
      <div className="mb-12">
        <span className="text-xs uppercase font-extrabold tracking-widest text-brand-peach">Security Checkout</span>
        <h1 className="text-3xl md:text-5xl font-black font-heading tracking-tight text-brand-dark mt-1">
          DELIVERY & PAYMENT
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 items-start">
        {/* Shipping Form */}
        <div className="lg:col-span-2 space-y-8 bg-white border border-brand-clay-dark rounded-4xl p-8 shadow-xl">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="flex items-center gap-2 border-b border-brand-clay-dark/60 pb-3">
              <Truck size={18} className="text-brand-peach" />
              <h3 className="font-heading font-bold text-brand-dark uppercase text-sm tracking-wider">
                Shipping Address
              </h3>
            </div>

            {/* Address fields */}
            <div>
              <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider block mb-1">
                Street Address
              </label>
              <input
                type="text"
                required
                value={street}
                onChange={(e) => setStreet(e.target.value)}
                placeholder="e.g. 123 Botanical Way"
                className="w-full text-xs font-semibold px-5 py-3 rounded-full border border-brand-clay-dark focus:outline-none focus:border-brand-peach bg-brand-cream"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider block mb-1">
                  City
                </label>
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="e.g. Los Angeles"
                  className="w-full text-xs font-semibold px-5 py-3 rounded-full border border-brand-clay-dark focus:outline-none focus:border-brand-peach bg-brand-cream"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider block mb-1">
                  State / Region
                </label>
                <input
                  type="text"
                  required
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  placeholder="e.g. CA"
                  className="w-full text-xs font-semibold px-5 py-3 rounded-full border border-brand-clay-dark focus:outline-none focus:border-brand-peach bg-brand-cream"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider block mb-1">
                  Zip / Postal Code
                </label>
                <input
                  type="text"
                  required
                  value={zipCode}
                  onChange={(e) => setZipCode(e.target.value)}
                  placeholder="e.g. 90001"
                  className="w-full text-xs font-semibold px-5 py-3 rounded-full border border-brand-clay-dark focus:outline-none focus:border-brand-peach bg-brand-cream"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider block mb-1">
                  Country
                </label>
                <input
                  type="text"
                  required
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  placeholder="e.g. USA"
                  className="w-full text-xs font-semibold px-5 py-3 rounded-full border border-brand-clay-dark focus:outline-none focus:border-brand-peach bg-brand-cream"
                />
              </div>
            </div>

            {/* Payment info section */}
            <div className="flex items-center gap-2 border-b border-brand-clay-dark/60 pb-3 pt-6">
              <CreditCard size={18} className="text-brand-peach" />
              <h3 className="font-heading font-bold text-brand-dark uppercase text-sm tracking-wider">
                Payment Details
              </h3>
            </div>

            <div className="p-4 bg-brand-clay-bg border border-brand-clay-dark rounded-2xl text-xs text-brand-dark/70 space-y-2 leading-relaxed">
              <p className="font-bold flex items-center gap-1.5 text-brand-peach">
                <Sparkles size={14} /> Out-of-the-box Test Mode Active
              </p>
              <p>Stripe payment configuration fallback handles checkouts mock-style. You can input any card details or leave them default to proceed instantly.</p>
            </div>

            {error && <p className="text-red-500 text-xs font-semibold">{error}</p>}

            <button
              type="submit"
              disabled={loading || cartItems.length === 0}
              className="w-full bg-brand-dark hover:bg-brand-peach text-white py-4.5 rounded-full font-bold font-heading text-sm uppercase tracking-widest transition-transform active:scale-98 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Processing Order...' : `Pay & Confirm Order — $${totalPrice.toFixed(2)}`}
            </button>
          </form>
        </div>

        {/* Mini Order Summary */}
        <div className="bg-brand-clay-bg border border-brand-clay-dark rounded-4xl p-6 space-y-4">
          <h3 className="font-heading font-bold text-sm text-brand-dark uppercase tracking-wider">
            Order Items
          </h3>

          <div className="space-y-4 max-h-56 overflow-y-auto pr-2">
            {cartItems.map((item) => {
              const activePrice = item.product.discountPrice && item.product.discountPrice < item.product.price
                ? item.product.discountPrice
                : item.product.price;
              return (
                <div key={item.product._id || item.product} className="flex justify-between items-center text-xs font-semibold border-b border-brand-clay-dark/40 pb-3">
                  <div>
                    <span className="text-brand-dark block font-bold truncate max-w-[150px]">{item.product.name}</span>
                    <span className="text-brand-dark/40 block">Qty: {item.quantity}</span>
                  </div>
                  <span className="text-brand-dark">${(activePrice * item.quantity).toFixed(2)}</span>
                </div>
              );
            })}
          </div>

          {/* Checkout Totals details */}
          <div className="space-y-2.5 pt-3 border-t border-brand-clay-dark/60 text-xs font-semibold text-brand-dark/70">
            <div className="flex justify-between">
              <span>Items Total</span>
              <span>${subtotal.toFixed(2)}</span>
            </div>
            {discountAmount > 0 && (
              <div className="flex justify-between text-brand-mint font-bold">
                <span>Discounts Applied</span>
                <span>-${discountAmount.toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span>Shipping cost</span>
              <span>{shippingPrice === 0 ? 'FREE' : `$${shippingPrice.toFixed(2)}`}</span>
            </div>
            <div className="flex justify-between">
              <span>Sales Tax (8%)</span>
              <span>${tax.toFixed(2)}</span>
            </div>
            <div className="flex justify-between items-center text-brand-dark border-t border-brand-clay-dark/60 pt-3">
              <span className="font-bold text-sm uppercase">Total</span>
              <span className="text-2xl font-bold font-heading">${totalPrice.toFixed(2)}</span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 justify-center text-[10px] font-bold text-neutral-400 uppercase tracking-widest mt-6">
            <ShieldCheck size={14} className="text-brand-mint" /> 256-Bit SSL Encrypted
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
