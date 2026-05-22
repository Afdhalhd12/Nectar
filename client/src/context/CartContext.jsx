import React, { createContext, useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { useAuth } from './AuthContext.jsx';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const [cartItems, setCartItems] = useState(() => {
    const local = localStorage.getItem('nectar_cart');
    return local ? JSON.parse(local) : [];
  });
  const [coupon, setCoupon] = useState(null);
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);

  // Sync to local storage
  useEffect(() => {
    localStorage.setItem('nectar_cart', JSON.stringify(cartItems));
  }, [cartItems]);

  // Sync with DB if user logs in / out
  useEffect(() => {
    const syncCartWithDB = async () => {
      if (isAuthenticated) {
        try {
          // 1. Fetch DB Cart
          const { data } = await axios.get('/api/cart');
          const dbItems = data.items.map(item => ({
            product: item.product,
            quantity: item.quantity
          }));

          if (cartItems.length > 0) {
            // Merge local cart into DB (overwrite or additive)
            const merged = [...cartItems];
            dbItems.forEach(dbItem => {
              const existsIndex = merged.findIndex(i => (i.product._id || i.product) === (dbItem.product._id || dbItem.product));
              if (existsIndex > -1) {
                merged[existsIndex].quantity = Math.max(merged[existsIndex].quantity, dbItem.quantity);
              } else {
                merged.push(dbItem);
              }
            });
            
            // Sync merged back to DB
            const syncPayload = merged.map(item => ({
              product: item.product._id || item.product,
              quantity: item.quantity
            }));
            await axios.post('/api/cart', { items: syncPayload });
            setCartItems(merged);
          } else {
            setCartItems(dbItems);
          }
        } catch (error) {
          console.error('Error syncing cart with database', error);
        }
      }
    };

    syncCartWithDB();
  }, [isAuthenticated]);

  // Sync cart changes back to DB (if logged in)
  const syncToDB = async (items) => {
    if (isAuthenticated) {
      try {
        const syncPayload = items.map(item => ({
          product: item.product._id || item.product,
          quantity: item.quantity
        }));
        await axios.post('/api/cart', { items: syncPayload });
      } catch (error) {
        console.error('Failed to sync cart updates to DB', error);
      }
    }
  };

  const addToCart = (product, quantity = 1) => {
    setCartItems(prev => {
      const existsIndex = prev.findIndex(item => (item.product._id || item.product) === product._id);
      let updated;
      if (existsIndex > -1) {
        updated = [...prev];
        updated[existsIndex].quantity += quantity;
      } else {
        updated = [...prev, { product, quantity }];
      }
      syncToDB(updated);
      return updated;
    });
  };

  const removeFromCart = (productId) => {
    setCartItems(prev => {
      const updated = prev.filter(item => (item.product._id || item.product) !== productId);
      syncToDB(updated);
      return updated;
    });
  };

  const updateQty = (productId, quantity) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setCartItems(prev => {
      const updated = prev.map(item => 
        (item.product._id || item.product) === productId ? { ...item, quantity } : item
      );
      syncToDB(updated);
      return updated;
    });
  };

  const clearCart = () => {
    setCartItems([]);
    setCoupon(null);
    syncToDB([]);
  };

  const applyCouponCode = async (code) => {
    try {
      const { data } = await axios.post('/api/coupons/apply', {
        code,
        cartTotal: subtotal
      });
      setCoupon(data);
      return { success: true, coupon: data };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to apply coupon'
      };
    }
  };

  const removeCoupon = () => {
    setCoupon(null);
  };

  // Computations
  const itemsCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  const subtotal = cartItems.reduce((acc, item) => {
    const activePrice = item.product.discountPrice && item.product.discountPrice < item.product.price
      ? item.product.discountPrice
      : item.product.price;
    return acc + activePrice * item.quantity;
  }, 0);

  const discountAmount = coupon
    ? coupon.discountType === 'percentage'
      ? subtotal * (coupon.discountAmount / 100)
      : Math.min(coupon.discountAmount, subtotal)
    : 0;

  const shippingPrice = subtotal > 50 || itemsCount === 0 ? 0 : 5.99;
  const tax = parseFloat(((subtotal - discountAmount) * 0.08).toFixed(2));
  const totalPrice = parseFloat((subtotal - discountAmount + shippingPrice + tax).toFixed(2));

  const triggerCheckout = async (shippingAddress) => {
    setCheckoutLoading(true);
    try {
      const { data } = await axios.post('/api/orders/checkout', {
        cartItems,
        shippingAddress,
        couponCode: coupon?.code
      });
      setCheckoutLoading(false);
      return data; // returns URL (Stripe or Mock)
    } catch (error) {
      setCheckoutLoading(false);
      throw new Error(error.response?.data?.message || 'Checkout failed');
    }
  };

  return (
    <CartContext.Provider value={{
      cartItems,
      addToCart,
      removeFromCart,
      updateQty,
      clearCart,
      applyCouponCode,
      removeCoupon,
      coupon,
      itemsCount,
      subtotal: parseFloat(subtotal.toFixed(2)),
      discountAmount: parseFloat(discountAmount.toFixed(2)),
      shippingPrice,
      tax,
      totalPrice,
      triggerCheckout,
      checkoutLoading,
      cartOpen,
      setCartOpen
    }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
export default CartContext;
