import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BarChart3, Package, ShoppingCart, Percent, RefreshCw, Plus, Edit2, Trash2, Check, Send } from 'lucide-react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext.jsx';

export const AdminDashboard = () => {
  const { user, isAdmin, token } = useAuth();
  const navigate = useNavigate();

  // Redirect if not admin
  useEffect(() => {
    if (!isAdmin) {
      navigate('/');
    }
  }, [isAdmin, navigate]);

  const [activeTab, setActiveTab] = useState('analytics');

  // API states
  const [stats, setStats] = useState(null);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [orders, setOrders] = useState([]);
  const [coupons, setCoupons] = useState([]);

  // Loaders
  const [statsLoading, setStatsLoading] = useState(true);
  const [productsLoading, setProductsLoading] = useState(true);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [couponsLoading, setCouponsLoading] = useState(true);

  // Form states (Product creation/edit)
  const [productName, setProductName] = useState('');
  const [productDesc, setProductDesc] = useState('');
  const [productShortDesc, setProductShortDesc] = useState('');
  const [productPrice, setProductPrice] = useState('');
  const [productStock, setProductStock] = useState('');
  const [productCategory, setProductCategory] = useState('');
  const [productTheme, setProductTheme] = useState('peach');
  const [productFlavor, setProductFlavor] = useState('');
  const [productImage, setProductImage] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [editId, setEditId] = useState('');

  // Form states (Coupon creation)
  const [couponCode, setCouponCode] = useState('');
  const [couponType, setCouponType] = useState('percentage');
  const [couponAmount, setCouponAmount] = useState('');
  const [couponMin, setCouponMin] = useState('');
  const [couponExpiry, setCouponExpiry] = useState('');

  // Form states (Order status edit)
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [orderStatusVal, setOrderStatusVal] = useState('Processing');
  const [trackingNumberVal, setTrackingNumberVal] = useState('');

  // Image Upload state
  const [uploading, setUploading] = useState(false);

  // Fetch Analytics Stats
  const fetchStats = async () => {
    setStatsLoading(true);
    try {
      const { data } = await axios.get('/api/admin/stats');
      setStats(data);
    } catch (err) {
      console.error(err);
    } finally {
      setStatsLoading(false);
    }
  };

  // Fetch Products
  const fetchProducts = async () => {
    setProductsLoading(true);
    try {
      const { data } = await axios.get('/api/products');
      setProducts(data.products);
    } catch (err) {
      console.error(err);
    } finally {
      setProductsLoading(false);
    }
  };

  // Fetch Categories
  const fetchCategories = async () => {
    try {
      const { data } = await axios.get('/api/products/categories');
      setCategories(data);
    } catch (err) {
      console.error(err);
    }
  };

  // Fetch Orders
  const fetchOrders = async () => {
    setOrdersLoading(true);
    try {
      const { data } = await axios.get('/api/orders');
      setOrders(data);
    } catch (err) {
      console.error(err);
    } finally {
      setOrdersLoading(false);
    }
  };

  // Fetch Coupons
  const fetchCoupons = async () => {
    setCouponsLoading(true);
    try {
      const { data } = await axios.get('/api/coupons');
      setCoupons(data);
    } catch (err) {
      console.error(err);
    } finally {
      setCouponsLoading(false);
    }
  };

  useEffect(() => {
    if (isAdmin) {
      fetchStats();
      fetchProducts();
      fetchCategories();
      fetchOrders();
      fetchCoupons();
    }
  }, [isAdmin]);

  // Handle local image file upload
  const handleUploadFile = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('image', file);
    setUploading(true);

    try {
      const config = {
        headers: {
          'Content-Type': 'multipart/form-data',
          Authorization: `Bearer ${token}`
        }
      };
      const { data } = await axios.post('/api/upload', formData, config);
      setProductImage(data.image);
      window.showToast('Image uploaded!', 'success');
    } catch (err) {
      window.showToast('Upload failed', 'error');
    } finally {
      setUploading(false);
    }
  };

  // Save Product (Create or Update)
  const handleSaveProduct = async (e) => {
    e.preventDefault();
    if (!productCategory) {
      window.showToast('Select a category!', 'error');
      return;
    }

    const payload = {
      name: productName,
      description: productDesc,
      shortDescription: productShortDesc,
      price: Number(productPrice),
      stock: Number(productStock),
      category: productCategory,
      themeColor: productTheme,
      flavorProfile: productFlavor,
      images: [productImage || '/uploads/can_lavender.png']
    };

    try {
      if (isEditing) {
        await axios.put(`/api/products/${editId}`, payload);
        window.showToast('Product updated!', 'success');
      } else {
        await axios.post('/api/products', payload);
        window.showToast('Product created!', 'success');
      }

      // Reset Form fields
      setProductName('');
      setProductDesc('');
      setProductShortDesc('');
      setProductPrice('');
      setProductStock('');
      setProductCategory('');
      setProductTheme('peach');
      setProductFlavor('');
      setProductImage('');
      setIsEditing(false);
      setEditId('');

      fetchProducts();
      fetchStats();
    } catch (err) {
      window.showToast(err.response?.data?.message || 'Save failed', 'error');
    }
  };

  const handleEditProduct = (prod) => {
    setProductName(prod.name);
    setProductDesc(prod.description);
    setProductShortDesc(prod.shortDescription || '');
    setProductPrice(prod.price);
    setProductStock(prod.stock);
    setProductCategory(prod.category?._id || prod.category);
    setProductTheme(prod.themeColor || 'peach');
    setProductFlavor(prod.flavorProfile || '');
    setProductImage(prod.images[0] || '');
    setIsEditing(true);
    setEditId(prod._id);
  };

  const handleDeleteProduct = async (id) => {
    if (!window.confirm('Delete this product?')) return;
    try {
      await axios.delete(`/api/products/${id}`);
      window.showToast('Product deleted!', 'success');
      fetchProducts();
      fetchStats();
    } catch (err) {
      window.showToast('Delete failed', 'error');
    }
  };

  // Save Coupon
  const handleSaveCoupon = async (e) => {
    e.preventDefault();
    const payload = {
      code: couponCode,
      discountType: couponType,
      discountAmount: Number(couponAmount),
      minPurchase: Number(couponMin || 0),
      expiryDate: new Date(couponExpiry)
    };

    try {
      await axios.post('/api/coupons', payload);
      window.showToast('Coupon created!', 'success');
      setCouponCode('');
      setCouponAmount('');
      setCouponMin('');
      setCouponExpiry('');
      fetchCoupons();
    } catch (err) {
      window.showToast(err.response?.data?.message || 'Coupon save failed', 'error');
    }
  };

  const handleDeleteCoupon = async (id) => {
    if (!window.confirm('Delete coupon?')) return;
    try {
      await axios.delete(`/api/coupons/${id}`);
      window.showToast('Coupon removed!', 'success');
      fetchCoupons();
    } catch (err) {
      window.showToast('Failed to remove coupon', 'error');
    }
  };

  // Update Order Status
  const handleUpdateOrderStatus = async (e) => {
    e.preventDefault();
    try {
      await axios.put(`/api/orders/${selectedOrder._id}/status`, {
        orderStatus: orderStatusVal,
        trackingNumber: trackingNumberVal
      });
      window.showToast('Order status updated!', 'success');
      setSelectedOrder(null);
      fetchOrders();
      fetchStats();
    } catch (err) {
      window.showToast('Update failed', 'error');
    }
  };

  return (
    <div className="pt-28 pb-20 px-6 max-w-7xl mx-auto">
      {/* Title */}
      <div className="mb-12 flex justify-between items-center border-b border-brand-clay-dark/60 pb-6">
        <div>
          <span className="text-xs uppercase font-extrabold tracking-widest text-brand-peach">Management</span>
          <h1 className="text-3xl md:text-5xl font-black font-heading tracking-tight text-brand-dark mt-1">
            ADMIN PANEL
          </h1>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Navigation Tabs */}
        <aside className="lg:col-span-1 bg-white border border-brand-clay-dark p-6 rounded-4xl space-y-2 h-fit">
          <button
            onClick={() => setActiveTab('analytics')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-xs font-bold uppercase tracking-wider transition-colors ${
              activeTab === 'analytics' ? 'bg-brand-peach text-white' : 'hover:bg-brand-clay-bg text-brand-dark/70'
            }`}
          >
            <BarChart3 size={16} /> Dashboard Summary
          </button>
          <button
            onClick={() => setActiveTab('products')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-xs font-bold uppercase tracking-wider transition-colors ${
              activeTab === 'products' ? 'bg-brand-peach text-white' : 'hover:bg-brand-clay-bg text-brand-dark/70'
            }`}
          >
            <Package size={16} /> Product Catalog
          </button>
          <button
            onClick={() => setActiveTab('orders')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-xs font-bold uppercase tracking-wider transition-colors ${
              activeTab === 'orders' ? 'bg-brand-peach text-white' : 'hover:bg-brand-clay-bg text-brand-dark/70'
            }`}
          >
            <ShoppingCart size={16} /> Sales Orders
          </button>
          <button
            onClick={() => setActiveTab('coupons')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-xs font-bold uppercase tracking-wider transition-colors ${
              activeTab === 'coupons' ? 'bg-brand-peach text-white' : 'hover:bg-brand-clay-bg text-brand-dark/70'
            }`}
          >
            <Percent size={16} /> Promo Coupons
          </button>
        </aside>

        {/* Dynamic Panels */}
        <main className="lg:col-span-3 w-full bg-white border border-brand-clay-dark p-8 rounded-4xl shadow-xl min-h-[60vh]">
          
          {/* 1. Analytics Dashboard */}
          {activeTab === 'analytics' && (
            <div className="space-y-12">
              <h3 className="font-heading font-bold text-lg text-brand-dark uppercase tracking-wide border-b border-brand-clay-dark pb-3">
                Analytics Summary
              </h3>

              {statsLoading ? (
                <div className="flex justify-center py-10 text-brand-peach">
                  <RefreshCw size={24} className="animate-spin" />
                </div>
              ) : stats ? (
                <div className="space-y-12">
                  {/* Metric Cards */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                    <div className="bg-brand-peach-light border border-brand-peach-bg p-5 rounded-3xl text-center">
                      <span className="text-2xl font-black font-heading text-brand-peach block mb-1">
                        ${stats.summary?.totalSales?.toFixed(2)}
                      </span>
                      <span className="text-[9px] font-bold text-neutral-400 uppercase tracking-widest">Total Sales</span>
                    </div>
                    <div className="bg-brand-mint-light border border-brand-mint-bg p-5 rounded-3xl text-center">
                      <span className="text-2xl font-black font-heading text-brand-mint block mb-1">
                        {stats.summary?.totalOrders}
                      </span>
                      <span className="text-[9px] font-bold text-neutral-400 uppercase tracking-widest">Total Orders</span>
                    </div>
                    <div className="bg-brand-lavender-light border border-brand-lavender-bg p-5 rounded-3xl text-center">
                      <span className="text-2xl font-black font-heading text-brand-lavender block mb-1">
                        {stats.summary?.totalUsers}
                      </span>
                      <span className="text-[9px] font-bold text-neutral-400 uppercase tracking-widest">Active Users</span>
                    </div>
                    <div className="bg-brand-lemon-light border border-brand-lemon-bg p-5 rounded-3xl text-center">
                      <span className="text-2xl font-black font-heading text-brand-lemon-dark block mb-1">
                        {stats.summary?.totalProducts}
                      </span>
                      <span className="text-[9px] font-bold text-neutral-400 uppercase tracking-widest">Beverage SKUs</span>
                    </div>
                  </div>

                  {/* SVG Chart mapping sales daily history */}
                  <div className="border border-brand-clay-dark rounded-4xl p-6 bg-brand-clay-bg/30">
                    <h4 className="font-heading font-bold text-xs uppercase tracking-wider text-neutral-500 mb-6">
                      Sales History (Last 7 Days)
                    </h4>
                    
                    {/* Inline Responsive SVG Line Plot */}
                    <div className="w-full h-48 bg-white border border-brand-clay-dark rounded-3xl p-4 flex items-center justify-center">
                      <svg viewBox="0 0 500 150" className="w-full h-full">
                        {/* Grid lines */}
                        <line x1="0" y1="120" x2="500" y2="120" stroke="#EFECE6" strokeWidth="1" />
                        <line x1="0" y1="70" x2="500" y2="70" stroke="#EFECE6" strokeWidth="1" />
                        <line x1="0" y1="20" x2="500" y2="20" stroke="#EFECE6" strokeWidth="1" />

                        {/* Chart plot mapping */}
                        {(() => {
                          const maxSales = Math.max(...stats.salesHistory.map((d) => d.sales), 100);
                          const points = stats.salesHistory
                            .map((d, index) => {
                              const x = (index / 6) * 450 + 25;
                              const y = 120 - (d.sales / maxSales) * 90;
                              return `${x},${y}`;
                            })
                            .join(' ');
                          
                          return (
                            <>
                              <polyline fill="none" stroke="#FD7E50" strokeWidth="3" points={points} />
                              {stats.salesHistory.map((d, index) => {
                                const x = (index / 6) * 450 + 25;
                                const y = 120 - (d.sales / maxSales) * 90;
                                return (
                                  <g key={index}>
                                    <circle cx={x} cy={y} r="4" fill="#1A1917" stroke="#FD7E50" strokeWidth="1.5" />
                                    <text x={x} y={145} fontSize="7" fontWeight="bold" fill="#A3A3A3" textAnchor="middle">
                                      {d.date.substring(5)}
                                    </text>
                                    <text x={x} y={y - 8} fontSize="7" fontWeight="bold" fill="#1A1917" textAnchor="middle">
                                      ${d.sales.toFixed(0)}
                                    </text>
                                  </g>
                                );
                              })}
                            </>
                          );
                        })()}
                      </svg>
                    </div>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-neutral-400">Failed to render dashboard analytics metrics.</p>
              )}
            </div>
          )}

          {/* 2. Product Catalog Tab */}
          {activeTab === 'products' && (
            <div className="space-y-12">
              <h3 className="font-heading font-bold text-lg text-brand-dark uppercase tracking-wide border-b border-brand-clay-dark pb-3">
                Manage Products
              </h3>

              {/* Product Form */}
              <form onSubmit={handleSaveProduct} className="bg-brand-clay-bg/30 border border-brand-clay-dark p-6 rounded-3xl space-y-6">
                <h4 className="font-heading font-bold text-xs uppercase tracking-wider text-brand-peach flex items-center gap-1.5">
                  <Plus size={16} /> {isEditing ? 'Edit Beverage' : 'Add New Beverage'}
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider block mb-1">Name</label>
                    <input
                      type="text"
                      required
                      value={productName}
                      onChange={(e) => setProductName(e.target.value)}
                      placeholder="Lumina Blossom"
                      className="w-full text-xs font-semibold px-4 py-2.5 rounded-full border border-brand-clay-dark focus:outline-none focus:border-brand-peach bg-brand-cream"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider block mb-1">Category</label>
                    <select
                      value={productCategory}
                      onChange={(e) => setProductCategory(e.target.value)}
                      className="w-full text-xs font-semibold px-4 py-2.5 rounded-full border border-brand-clay-dark focus:outline-none focus:border-brand-peach bg-brand-cream cursor-pointer"
                    >
                      <option value="">Select Category</option>
                      {categories.map((cat) => (
                        <option key={cat._id} value={cat._id}>{cat.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div>
                    <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider block mb-1">Price ($)</label>
                    <input
                      type="number"
                      step="0.01"
                      required
                      value={productPrice}
                      onChange={(e) => setProductPrice(e.target.value)}
                      className="w-full text-xs font-semibold px-4 py-2.5 rounded-full border border-brand-clay-dark focus:outline-none focus:border-brand-peach bg-brand-cream"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider block mb-1">Stock</label>
                    <input
                      type="number"
                      required
                      value={productStock}
                      onChange={(e) => setProductStock(e.target.value)}
                      className="w-full text-xs font-semibold px-4 py-2.5 rounded-full border border-brand-clay-dark focus:outline-none focus:border-brand-peach bg-brand-cream"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider block mb-1">Theme Color</label>
                    <select
                      value={productTheme}
                      onChange={(e) => setProductTheme(e.target.value)}
                      className="w-full text-xs font-semibold px-4 py-2.5 rounded-full border border-brand-clay-dark focus:outline-none focus:border-brand-peach bg-brand-cream cursor-pointer"
                    >
                      <option value="peach">Peach</option>
                      <option value="mint">Mint</option>
                      <option value="lavender">Lavender</option>
                      <option value="lemon">Lemon</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider block mb-1">Flavor Profile</label>
                    <input
                      type="text"
                      value={productFlavor}
                      onChange={(e) => setProductFlavor(e.target.value)}
                      placeholder="Floral, Crisp, Zesty"
                      className="w-full text-xs font-semibold px-4 py-2.5 rounded-full border border-brand-clay-dark focus:outline-none focus:border-brand-peach bg-brand-cream"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider block mb-1">Short Description</label>
                    <input
                      type="text"
                      value={productShortDesc}
                      onChange={(e) => setProductShortDesc(e.target.value)}
                      className="w-full text-xs font-semibold px-4 py-2.5 rounded-full border border-brand-clay-dark focus:outline-none focus:border-brand-peach bg-brand-cream"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider block mb-1">Upload Product Image</label>
                    <div className="flex gap-2">
                      <input
                        type="file"
                        onChange={handleUploadFile}
                        className="text-xs file:bg-brand-dark file:text-white file:border-0 file:rounded-full file:px-4 file:py-1.5 file:font-bold hover:file:bg-brand-peach file:cursor-pointer flex-1"
                      />
                      {uploading && <RefreshCw size={14} className="animate-spin text-brand-peach align-middle self-center" />}
                    </div>
                  </div>
                </div>

                <div>
                  <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider block mb-1">Description</label>
                  <textarea
                    required
                    rows="3"
                    value={productDesc}
                    onChange={(e) => setProductDesc(e.target.value)}
                    className="w-full text-xs font-semibold px-4 py-3 rounded-2xl border border-brand-clay-dark focus:outline-none focus:border-brand-peach bg-brand-cream"
                  />
                </div>

                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="bg-brand-dark hover:bg-brand-peach text-white px-6 py-3 rounded-full text-xs font-bold uppercase tracking-wider transition-colors"
                  >
                    Save Beverage
                  </button>
                  {isEditing && (
                    <button
                      type="button"
                      onClick={() => {
                        setIsEditing(false);
                        setProductName('');
                        setProductDesc('');
                        setProductShortDesc('');
                        setProductPrice('');
                        setProductStock('');
                        setProductCategory('');
                        setProductTheme('peach');
                        setProductFlavor('');
                        setProductImage('');
                        setEditId('');
                      }}
                      className="bg-neutral-200 hover:bg-neutral-300 text-brand-dark px-6 py-3 rounded-full text-xs font-bold uppercase tracking-wider transition-colors"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </form>

              {/* Product list */}
              {productsLoading ? (
                <div className="flex justify-center text-brand-peach py-10">
                  <RefreshCw size={24} className="animate-spin" />
                </div>
              ) : (
                <div className="overflow-x-auto border border-brand-clay-dark rounded-3xl">
                  <table className="w-full text-left border-collapse text-xs font-medium">
                    <thead>
                      <tr className="bg-brand-clay-bg/60 border-b border-brand-clay-dark uppercase text-[9px] font-bold text-neutral-400 tracking-wider">
                        <th className="p-4">SKU</th>
                        <th className="p-4">Name</th>
                        <th className="p-4">Category</th>
                        <th className="p-4">Price</th>
                        <th className="p-4">Stock</th>
                        <th className="p-4 text-center">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {products.map((prod) => (
                        <tr key={prod._id} className="border-b border-brand-clay-dark hover:bg-brand-clay-bg/25">
                          <td className="p-4 font-bold">{prod.sku}</td>
                          <td className="p-4 font-bold text-brand-dark">{prod.name}</td>
                          <td className="p-4">{prod.category?.name || 'Beverage'}</td>
                          <td className="p-4 font-bold">${prod.price?.toFixed(2)}</td>
                          <td className="p-4">{prod.stock} cans</td>
                          <td className="p-4 flex items-center justify-center gap-2">
                            <button
                              onClick={() => handleEditProduct(prod)}
                              className="w-8 h-8 rounded-full border border-brand-clay-dark hover:bg-brand-peach hover:text-white flex items-center justify-center transition-colors"
                            >
                              <Edit2 size={12} />
                            </button>
                            <button
                              onClick={() => handleDeleteProduct(prod._id)}
                              className="w-8 h-8 rounded-full border border-brand-clay-dark hover:bg-red-500 hover:text-white flex items-center justify-center transition-colors"
                            >
                              <Trash2 size={12} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* 3. Orders tracking Tab */}
          {activeTab === 'orders' && (
            <div className="space-y-6">
              <h3 className="font-heading font-bold text-lg text-brand-dark uppercase tracking-wide border-b border-brand-clay-dark pb-3">
                Order Tracking
              </h3>

              {selectedOrder ? (
                // Edit order status panel
                <form onSubmit={handleUpdateOrderStatus} className="bg-brand-clay-bg/30 border border-brand-clay-dark p-6 rounded-3xl space-y-6">
                  <h4 className="font-heading font-bold text-xs uppercase tracking-wider text-brand-peach">
                    Update Order status: #{selectedOrder._id.substring(12).toUpperCase()}
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider block mb-1">Status</label>
                      <select
                        value={orderStatusVal}
                        onChange={(e) => setOrderStatusVal(e.target.value)}
                        className="w-full text-xs font-semibold px-4 py-2.5 rounded-full border border-brand-clay-dark focus:outline-none focus:border-brand-peach bg-brand-cream cursor-pointer"
                      >
                        <option value="Pending">Pending</option>
                        <option value="Processing">Processing</option>
                        <option value="Shipped">Shipped</option>
                        <option value="Delivered">Delivered</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider block mb-1">Tracking Number</label>
                      <input
                        type="text"
                        value={trackingNumberVal}
                        onChange={(e) => setTrackingNumberVal(e.target.value)}
                        placeholder="e.g. UPS-1002394"
                        className="w-full text-xs font-semibold px-4 py-2.5 rounded-full border border-brand-clay-dark focus:outline-none focus:border-brand-peach bg-brand-cream"
                      />
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="submit"
                      className="bg-brand-dark hover:bg-brand-peach text-white px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider transition-colors"
                    >
                      Update
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedOrder(null)}
                      className="bg-neutral-200 text-brand-dark px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              ) : null}

              {ordersLoading ? (
                <div className="flex justify-center text-brand-peach py-10">
                  <RefreshCw size={24} className="animate-spin" />
                </div>
              ) : (
                <div className="overflow-x-auto border border-brand-clay-dark rounded-3xl">
                  <table className="w-full text-left border-collapse text-xs font-medium">
                    <thead>
                      <tr className="bg-brand-clay-bg/60 border-b border-brand-clay-dark uppercase text-[9px] font-bold text-neutral-400 tracking-wider">
                        <th className="p-4">Order ID</th>
                        <th className="p-4">Customer</th>
                        <th className="p-4">Total</th>
                        <th className="p-4">Paid</th>
                        <th className="p-4">Status</th>
                        <th className="p-4 text-center">Tracking</th>
                        <th className="p-4 text-center">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {orders.map((ord) => (
                        <tr key={ord._id} className="border-b border-brand-clay-dark hover:bg-brand-clay-bg/25">
                          <td className="p-4 font-bold">#{ord._id.substring(12).toUpperCase()}</td>
                          <td className="p-4">{ord.user?.name || 'Customer'}</td>
                          <td className="p-4 font-bold">${ord.totalPrice?.toFixed(2)}</td>
                          <td className="p-4 font-semibold">
                            {ord.isPaid ? (
                              <span className="text-brand-mint">Paid</span>
                            ) : (
                              <span className="text-red-500">Unpaid</span>
                            )}
                          </td>
                          <td className="p-4">
                            <span className={`inline-block text-[9px] font-bold px-2 py-0.5 rounded-full uppercase ${
                              ord.orderStatus === 'Delivered' ? 'bg-green-100 text-green-700' :
                              ord.orderStatus === 'Shipped' ? 'bg-blue-100 text-blue-700' :
                              ord.orderStatus === 'Processing' ? 'bg-amber-100 text-amber-700' : 'bg-neutral-100 text-neutral-600'
                            }`}>
                              {ord.orderStatus}
                            </span>
                          </td>
                          <td className="p-4 text-center font-bold text-[10px] text-neutral-500">{ord.trackingNumber || '—'}</td>
                          <td className="p-4 text-center">
                            <button
                              onClick={() => {
                                setSelectedOrder(ord);
                                setOrderStatusVal(ord.orderStatus);
                                setTrackingNumberVal(ord.trackingNumber || '');
                              }}
                              className="px-3 py-1.5 rounded-full bg-brand-dark hover:bg-brand-peach text-white text-[10px] font-bold uppercase tracking-wider"
                            >
                              Edit
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* 4. Coupon creation Tab */}
          {activeTab === 'coupons' && (
            <div className="space-y-12">
              <h3 className="font-heading font-bold text-lg text-brand-dark uppercase tracking-wide border-b border-brand-clay-dark pb-3">
                Manage Coupons
              </h3>

              {/* Coupon Form */}
              <form onSubmit={handleSaveCoupon} className="bg-brand-clay-bg/30 border border-brand-clay-dark p-6 rounded-3xl space-y-6">
                <h4 className="font-heading font-bold text-xs uppercase tracking-wider text-brand-peach flex items-center gap-1.5">
                  <Percent size={16} /> Create Promo Code
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider block mb-1">Promo Code</label>
                    <input
                      type="text"
                      required
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value)}
                      placeholder="e.g. SIPPERS20"
                      className="w-full text-xs font-semibold px-4 py-2.5 rounded-full border border-brand-clay-dark focus:outline-none focus:border-brand-peach bg-brand-cream uppercase"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider block mb-1">Discount Type</label>
                    <select
                      value={couponType}
                      onChange={(e) => setCouponType(e.target.value)}
                      className="w-full text-xs font-semibold px-4 py-2.5 rounded-full border border-brand-clay-dark focus:outline-none focus:border-brand-peach bg-brand-cream cursor-pointer"
                    >
                      <option value="percentage">Percentage (%)</option>
                      <option value="fixed">Fixed ($)</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider block mb-1">Discount Value</label>
                    <input
                      type="number"
                      required
                      value={couponAmount}
                      onChange={(e) => setCouponAmount(e.target.value)}
                      className="w-full text-xs font-semibold px-4 py-2.5 rounded-full border border-brand-clay-dark focus:outline-none focus:border-brand-peach bg-brand-cream"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider block mb-1">Min Purchase ($)</label>
                    <input
                      type="number"
                      value={couponMin}
                      onChange={(e) => setCouponMin(e.target.value)}
                      className="w-full text-xs font-semibold px-4 py-2.5 rounded-full border border-brand-clay-dark focus:outline-none focus:border-brand-peach bg-brand-cream"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider block mb-1">Expiry Date</label>
                    <input
                      type="date"
                      required
                      value={couponExpiry}
                      onChange={(e) => setCouponExpiry(e.target.value)}
                      className="w-full text-xs font-semibold px-4 py-2.5 rounded-full border border-brand-clay-dark focus:outline-none focus:border-brand-peach bg-brand-cream cursor-pointer"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="bg-brand-dark hover:bg-brand-peach text-white px-6 py-3 rounded-full text-xs font-bold uppercase tracking-wider transition-colors"
                >
                  Create Coupon
                </button>
              </form>

              {/* Coupon list table */}
              {couponsLoading ? (
                <div className="flex justify-center text-brand-peach py-10">
                  <RefreshCw size={24} className="animate-spin" />
                </div>
              ) : (
                <div className="overflow-x-auto border border-brand-clay-dark rounded-3xl">
                  <table className="w-full text-left border-collapse text-xs font-medium">
                    <thead>
                      <tr className="bg-brand-clay-bg/60 border-b border-brand-clay-dark uppercase text-[9px] font-bold text-neutral-400 tracking-wider">
                        <th className="p-4">Code</th>
                        <th className="p-4">Discount</th>
                        <th className="p-4">Min. Spend</th>
                        <th className="p-4">Expiry Date</th>
                        <th className="p-4">Usage count</th>
                        <th className="p-4 text-center">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {coupons.map((coup) => (
                        <tr key={coup._id} className="border-b border-brand-clay-dark hover:bg-brand-clay-bg/25">
                          <td className="p-4 font-bold text-brand-peach">{coup.code}</td>
                          <td className="p-4">
                            {coup.discountType === 'percentage'
                              ? `${coup.discountAmount}% off`
                              : `$${coup.discountAmount} off`}
                          </td>
                          <td className="p-4">${coup.minPurchase?.toFixed(2)}</td>
                          <td className="p-4">{new Date(coup.expiryDate).toLocaleDateString()}</td>
                          <td className="p-4">{coup.usageCount} / {coup.usageLimit} times</td>
                          <td className="p-4 text-center">
                            <button
                              onClick={() => handleDeleteCoupon(coup._id)}
                              className="w-8 h-8 rounded-full border border-brand-clay-dark hover:bg-red-500 hover:text-white flex items-center justify-center transition-colors mx-auto"
                            >
                              <Trash2 size={12} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default AdminDashboard;
