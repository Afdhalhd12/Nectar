import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { User as UserIcon, Package, MapPin, Heart, Key, Edit, RefreshCw } from 'lucide-react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext.jsx';

export const UserDashboard = () => {
  const { user, updateProfile, logout } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('orders');
  const [orders, setOrders] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [wishlistLoading, setWishlistLoading] = useState(true);

  // Profile Edit fields
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [password, setPassword] = useState('');
  const [profileMessage, setProfileMessage] = useState('');
  const [profileError, setProfileError] = useState('');
  const [profileLoading, setProfileLoading] = useState(false);

  // Address fields
  const [street, setStreet] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [zipCode, setZipCode] = useState('');
  const [country, setCountry] = useState('USA');

  // Load User Orders
  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const { data } = await axios.get('/api/orders/myorders');
        setOrders(data);
      } catch (err) {
        console.error('Failed to load orders', err);
      } finally {
        setOrdersLoading(false);
      }
    };

    if (activeTab === 'orders') {
      fetchOrders();
    }
  }, [activeTab]);

  // Load Wishlist
  useEffect(() => {
    const fetchWishlist = async () => {
      try {
        const { data } = await axios.get('/api/wishlist');
        setWishlist(data);
      } catch (err) {
        console.error('Failed to load wishlist', err);
      } finally {
        setWishlistLoading(false);
      }
    };

    if (activeTab === 'wishlist') {
      fetchWishlist();
    }
  }, [activeTab]);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setProfileLoading(true);
    setProfileMessage('');
    setProfileError('');

    try {
      await updateProfile({ name, email, password });
      setProfileMessage('Profile updated successfully!');
      setPassword('');
      window.showToast('Profile updated!', 'success');
    } catch (err) {
      setProfileError(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setProfileLoading(false);
    }
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    if (!street || !city || !state || !zipCode) return;

    try {
      const addresses = [...(user.addresses || []), { street, city, state, zipCode, country, isDefault: true }];
      await updateProfile({ addresses });
      window.showToast('Address added!', 'success');
      setStreet('');
      setCity('');
      setState('');
      setZipCode('');
    } catch (err) {
      window.showToast('Failed to add address', 'error');
    }
  };

  const handleRemoveWishlist = async (productId) => {
    try {
      await axios.delete(`/api/wishlist/${productId}`);
      setWishlist((prev) => prev.filter((p) => p._id !== productId));
      window.showToast('Removed from wishlist!', 'success');
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="pt-28 pb-20 px-6 max-w-7xl mx-auto">
      {/* Title */}
      <div className="mb-12 flex flex-col md:flex-row justify-between items-baseline gap-4">
        <div>
          <span className="text-xs uppercase font-extrabold tracking-widest text-brand-peach">Dashboard</span>
          <h1 className="text-3xl md:text-5xl font-black font-heading tracking-tight text-brand-dark mt-1">
            WELCOME, {user?.name.toUpperCase()}
          </h1>
        </div>

        <button
          onClick={() => { logout(); navigate('/'); }}
          className="text-xs font-bold text-red-500 hover:underline uppercase tracking-wider"
        >
          Sign Out
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        {/* Navigation Sidebar */}
        <aside className="md:col-span-1 bg-white border border-brand-clay-dark p-6 rounded-4xl space-y-2 h-fit">
          <button
            onClick={() => setActiveTab('orders')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-xs font-bold uppercase tracking-wider transition-colors ${
              activeTab === 'orders' ? 'bg-brand-peach text-white' : 'hover:bg-brand-clay-bg text-brand-dark/70'
            }`}
          >
            <Package size={16} /> My Orders
          </button>
          <button
            onClick={() => setActiveTab('profile')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-xs font-bold uppercase tracking-wider transition-colors ${
              activeTab === 'profile' ? 'bg-brand-peach text-white' : 'hover:bg-brand-clay-bg text-brand-dark/70'
            }`}
          >
            <UserIcon size={16} /> Account Info
          </button>
          <button
            onClick={() => setActiveTab('addresses')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-xs font-bold uppercase tracking-wider transition-colors ${
              activeTab === 'addresses' ? 'bg-brand-peach text-white' : 'hover:bg-brand-clay-bg text-brand-dark/70'
            }`}
          >
            <MapPin size={16} /> Shipping Addresses
          </button>
          <button
            onClick={() => setActiveTab('wishlist')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-xs font-bold uppercase tracking-wider transition-colors ${
              activeTab === 'wishlist' ? 'bg-brand-peach text-white' : 'hover:bg-brand-clay-bg text-brand-dark/70'
            }`}
          >
            <Heart size={16} /> Wishlist
          </button>
        </aside>

        {/* Tab Panel contents */}
        <main className="md:col-span-3 w-full bg-white border border-brand-clay-dark p-8 rounded-4xl shadow-xl min-h-[50vh]">
          
          {/* 1. Orders History Tab */}
          {activeTab === 'orders' && (
            <div className="space-y-6">
              <h3 className="font-heading font-bold text-lg text-brand-dark uppercase tracking-wide border-b border-brand-clay-dark/60 pb-3">
                Order History
              </h3>

              {ordersLoading ? (
                <div className="flex justify-center py-10 text-brand-peach">
                  <RefreshCw size={24} className="animate-spin" />
                </div>
              ) : orders.length === 0 ? (
                <div className="text-center py-12 text-brand-dark/50">
                  <p className="font-semibold text-sm">No orders found.</p>
                  <button onClick={() => navigate('/shop')} className="text-brand-peach hover:underline text-xs font-bold mt-2 uppercase tracking-wider">
                    Place your first order
                  </button>
                </div>
              ) : (
                <div className="space-y-6">
                  {orders.map((order) => (
                    <div key={order._id} className="border border-brand-clay-dark rounded-3xl p-6 bg-brand-clay-bg/20 space-y-4">
                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 border-b border-brand-clay-dark pb-3">
                        <div>
                          <span className="text-[10px] uppercase font-bold text-neutral-400">Order ID</span>
                          <span className="block font-heading font-black text-sm text-brand-dark">
                            #{order._id.substring(12).toUpperCase()}
                          </span>
                        </div>
                        <div>
                          <span className="text-[10px] uppercase font-bold text-neutral-400 block text-left sm:text-right">Date</span>
                          <span className="font-semibold text-xs text-brand-dark">
                            {new Date(order.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        <div>
                          <span className="text-[10px] uppercase font-bold text-neutral-400 block text-left sm:text-right">Status</span>
                          <span className={`inline-block text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full ${
                            order.orderStatus === 'Delivered' ? 'bg-green-100 text-green-700' :
                            order.orderStatus === 'Shipped' ? 'bg-blue-100 text-blue-700' :
                            order.orderStatus === 'Processing' ? 'bg-amber-100 text-amber-700' : 'bg-neutral-100 text-neutral-600'
                          }`}>
                            {order.orderStatus}
                          </span>
                        </div>
                      </div>

                      {/* Items */}
                      <div className="space-y-2">
                        {order.orderItems.map((item) => (
                          <div key={item._id} className="flex justify-between items-center text-xs font-semibold">
                            <span className="text-brand-dark">
                              {item.name} <span className="text-neutral-400 font-bold">x {item.quantity}</span>
                            </span>
                            <span className="text-brand-dark font-heading">${(item.price * item.quantity).toFixed(2)}</span>
                          </div>
                        ))}
                      </div>

                      {/* Total */}
                      <div className="flex justify-between items-center pt-3 border-t border-brand-clay-dark/40 text-xs font-bold">
                        <span className="text-neutral-400 uppercase">Paid Total</span>
                        <span className="text-brand-dark text-base">${order.totalPrice.toFixed(2)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 2. Account Profile Tab */}
          {activeTab === 'profile' && (
            <div className="space-y-6">
              <h3 className="font-heading font-bold text-lg text-brand-dark uppercase tracking-wide border-b border-brand-clay-dark/60 pb-3">
                Profile Information
              </h3>

              <form onSubmit={handleUpdateProfile} className="space-y-4 max-w-md">
                <div>
                  <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider block mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full text-xs font-semibold px-4 py-2.5 rounded-full border border-brand-clay-dark focus:outline-none focus:border-brand-peach bg-brand-cream"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider block mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full text-xs font-semibold px-4 py-2.5 rounded-full border border-brand-clay-dark focus:outline-none focus:border-brand-peach bg-brand-cream"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider block mb-1">
                    Change Password (Optional)
                  </label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="LEAVE BLANK TO KEEP CURRENT"
                    className="w-full pl-4 pr-5 py-2.5 text-xs font-semibold rounded-full border border-brand-clay-dark focus:outline-none focus:border-brand-peach bg-brand-cream"
                  />
                </div>

                {profileMessage && <p className="text-brand-mint text-xs font-semibold">{profileMessage}</p>}
                {profileError && <p className="text-red-500 text-xs font-semibold">{profileError}</p>}

                <button
                  type="submit"
                  disabled={profileLoading}
                  className="bg-brand-dark hover:bg-brand-peach text-white px-6 py-3 rounded-full text-xs font-bold uppercase tracking-wider transition-colors"
                >
                  {profileLoading ? 'Saving...' : 'Save Changes'}
                </button>
              </form>
            </div>
          )}

          {/* 3. Addresses Tab */}
          {activeTab === 'addresses' && (
            <div className="space-y-8">
              <h3 className="font-heading font-bold text-lg text-brand-dark uppercase tracking-wide border-b border-brand-clay-dark/60 pb-3">
                Saved Addresses
              </h3>

              {/* List current addresses */}
              {user.addresses?.length === 0 ? (
                <p className="text-xs text-brand-dark/50 font-semibold">No addresses saved yet.</p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {user.addresses?.map((addr, i) => (
                    <div key={i} className="border border-brand-clay-dark p-4 rounded-3xl relative bg-brand-clay-bg/30">
                      <span className="block font-semibold text-xs text-brand-dark">{addr.street}</span>
                      <span className="block text-neutral-500 text-[10px] mt-0.5">
                        {addr.city}, {addr.state} {addr.zipCode}
                      </span>
                      <span className="block text-neutral-500 text-[10px]">{addr.country}</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Add address form */}
              <form onSubmit={handleAddAddress} className="space-y-4 max-w-md pt-6 border-t border-brand-clay-dark/40">
                <h4 className="font-heading font-bold text-xs uppercase tracking-wider text-brand-dark/60">
                  Add New Address
                </h4>

                <div>
                  <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider block mb-1">
                    Street Address
                  </label>
                  <input
                    type="text"
                    required
                    value={street}
                    onChange={(e) => setStreet(e.target.value)}
                    placeholder="e.g. 10 Peach Street"
                    className="w-full text-xs font-semibold px-4 py-2.5 rounded-full border border-brand-clay-dark focus:outline-none focus:border-brand-peach bg-brand-cream"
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
                      className="w-full text-xs font-semibold px-4 py-2.5 rounded-full border border-brand-clay-dark focus:outline-none focus:border-brand-peach bg-brand-cream"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider block mb-1">
                      State
                    </label>
                    <input
                      type="text"
                      required
                      value={state}
                      onChange={(e) => setState(e.target.value)}
                      className="w-full text-xs font-semibold px-4 py-2.5 rounded-full border border-brand-clay-dark focus:outline-none focus:border-brand-peach bg-brand-cream"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider block mb-1">
                      Zip Code
                    </label>
                    <input
                      type="text"
                      required
                      value={zipCode}
                      onChange={(e) => setZipCode(e.target.value)}
                      className="w-full text-xs font-semibold px-4 py-2.5 rounded-full border border-brand-clay-dark focus:outline-none focus:border-brand-peach bg-brand-cream"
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
                      className="w-full text-xs font-semibold px-4 py-2.5 rounded-full border border-brand-clay-dark focus:outline-none focus:border-brand-peach bg-brand-cream"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="bg-brand-dark hover:bg-brand-peach text-white px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider transition-colors"
                >
                  Save Address
                </button>
              </form>
            </div>
          )}

          {/* 4. Wishlist Tab */}
          {activeTab === 'wishlist' && (
            <div className="space-y-6">
              <h3 className="font-heading font-bold text-lg text-brand-dark uppercase tracking-wide border-b border-brand-clay-dark/60 pb-3">
                My Wishlist
              </h3>

              {wishlistLoading ? (
                <div className="flex justify-center py-10 text-brand-peach">
                  <RefreshCw size={24} className="animate-spin" />
                </div>
              ) : wishlist.length === 0 ? (
                <p className="text-xs text-brand-dark/50 font-semibold text-center py-10">Your wishlist is empty.</p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {wishlist.map((prod) => (
                    <div key={prod._id} className="border border-brand-clay-dark p-4 rounded-3xl flex items-center justify-between gap-4 bg-brand-clay-bg/30">
                      <div>
                        <Link to={`/products/${prod.slug}`} className="font-heading font-bold text-brand-dark hover:underline block text-sm">
                          {prod.name}
                        </Link>
                        <span className="text-[10px] font-bold text-neutral-400 block">${prod.price.toFixed(2)}</span>
                      </div>
                      <button
                        onClick={() => handleRemoveWishlist(prod._id)}
                        className="text-xs font-bold text-red-500 hover:underline"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default UserDashboard;
