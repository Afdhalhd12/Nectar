import React, { useEffect, useState } from 'react';
import { Search, SlidersHorizontal, ArrowUpDown, ChevronLeft, ChevronRight } from 'lucide-react';
import axios from 'axios';
import ProductCard from '../components/ProductCard.jsx';
import ProductQuickView from '../components/ProductQuickView.jsx';
import Skeleton from '../components/Skeleton.jsx';

export const Shop = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filter States
  const [keyword, setKeyword] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);

  // Quick View State
  const [quickViewProduct, setQuickViewProduct] = useState(null);

  // Fetch Categories
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const { data } = await axios.get('/api/products/categories');
        setCategories(data);
      } catch (err) {
        console.error('Failed to load categories', err);
      }
    };
    fetchCategories();
  }, []);

  // Fetch Products matching filters
  const fetchProducts = async () => {
    setLoading(true);
    setError('');
    try {
      const params = {
        keyword,
        category: selectedCategory,
        minPrice,
        maxPrice,
        sortBy,
        page,
        pageSize: 6
      };

      const { data } = await axios.get('/api/products', { params });
      setProducts(data.products);
      setPages(data.pages);
      setPage(data.page);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [selectedCategory, sortBy, page]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchProducts();
  };

  const handleResetFilters = () => {
    setKeyword('');
    setSelectedCategory('');
    setMinPrice('');
    setMaxPrice('');
    setSortBy('newest');
    setPage(1);
  };

  return (
    <div className="pt-28 pb-20 px-6 max-w-7xl mx-auto">
      {/* Title */}
      <div className="mb-12 text-center md:text-left">
        <span className="text-xs uppercase font-extrabold tracking-widest text-brand-peach">Catalog</span>
        <h1 className="text-3xl md:text-5xl font-black font-heading tracking-tight text-brand-dark mt-1">
          SHOP THE FLAVORS
        </h1>
      </div>

      <div className="flex flex-col md:flex-row gap-8 items-start">
        {/* Filters Sidebar */}
        <aside className="w-full md:w-64 bg-white border border-brand-clay-dark p-6 rounded-3xl space-y-6 flex-shrink-0">
          <div className="flex items-center justify-between pb-4 border-b border-brand-clay-dark/60">
            <h3 className="font-heading font-bold text-brand-dark flex items-center gap-2 text-sm uppercase tracking-wider">
              <SlidersHorizontal size={16} /> Filters
            </h3>
            <button
              onClick={handleResetFilters}
              className="text-xs font-bold text-brand-peach hover:underline"
            >
              Reset All
            </button>
          </div>

          {/* Search Box */}
          <form onSubmit={handleSearchSubmit} className="relative">
            <input
              type="text"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="Search..."
              className="w-full pl-9 pr-4 py-2.5 text-xs font-semibold rounded-full border border-brand-clay-dark focus:outline-none focus:border-brand-peach bg-brand-cream"
            />
            <button type="submit" className="absolute left-3 top-1/2 transform -translate-y-1/2 text-neutral-400 hover:text-brand-peach">
              <Search size={14} />
            </button>
          </form>

          {/* Categories list */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold text-brand-dark uppercase tracking-wider">Category</h4>
            <div className="flex flex-col gap-1.5">
              <button
                onClick={() => { setSelectedCategory(''); setPage(1); }}
                className={`text-left text-xs font-semibold px-3 py-2 rounded-full transition-colors ${
                  !selectedCategory ? 'bg-brand-peach text-white font-bold' : 'hover:bg-brand-clay-bg text-brand-dark/70'
                }`}
              >
                All Categories
              </button>
              {categories.map((cat) => (
                <button
                  key={cat._id}
                  onClick={() => { setSelectedCategory(cat._id); setPage(1); }}
                  className={`text-left text-xs font-semibold px-3 py-2 rounded-full transition-colors ${
                    selectedCategory === cat._id ? 'bg-brand-peach text-white font-bold' : 'hover:bg-brand-clay-bg text-brand-dark/70'
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>

          {/* Price Range Filter */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-brand-dark uppercase tracking-wider">Price Range</h4>
            <div className="flex items-center gap-2">
              <input
                type="number"
                placeholder="MIN"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
                className="w-full px-3 py-2 text-xs font-semibold text-center border border-brand-clay-dark rounded-xl focus:outline-none focus:border-brand-peach bg-brand-cream"
              />
              <span className="text-xs font-bold text-neutral-400">—</span>
              <input
                type="number"
                placeholder="MAX"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                className="w-full px-3 py-2 text-xs font-semibold text-center border border-brand-clay-dark rounded-xl focus:outline-none focus:border-brand-peach bg-brand-cream"
              />
            </div>
            <button
              onClick={() => { setPage(1); fetchProducts(); }}
              className="w-full bg-brand-dark hover:bg-brand-peach text-white text-xs font-bold py-2 rounded-xl transition-colors uppercase tracking-wider"
            >
              Apply Price
            </button>
          </div>
        </aside>

        {/* Products Grid Section */}
        <section className="flex-1 w-full">
          {/* Top Sorting Controls bar */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white border border-brand-clay-dark px-6 py-4 rounded-3xl mb-8">
            <span className="text-xs font-bold text-brand-dark/50 uppercase tracking-wider">
              Showing {products.length} Products
            </span>

            <div className="flex items-center gap-2">
              <ArrowUpDown size={14} className="text-brand-dark/40" />
              <select
                value={sortBy}
                onChange={(e) => { setSortBy(e.target.value); setPage(1); }}
                className="text-xs font-bold border-0 bg-transparent py-1 pr-6 focus:outline-none text-brand-dark cursor-pointer uppercase tracking-wider"
              >
                <option value="newest">Newest First</option>
                <option value="priceAsc">Price: Low to High</option>
                <option value="priceDesc">Price: High to Low</option>
                <option value="rating">Rating</option>
              </select>
            </div>
          </div>

          {/* Grid display */}
          {error && (
            <div className="bg-red-50 text-red-500 rounded-3xl p-6 text-center text-sm font-semibold border border-red-200">
              {error}
            </div>
          )}

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {[...Array(6)].map((_, i) => (
                <Skeleton key={i} type="product" />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-20 bg-white border border-brand-clay-dark rounded-3xl p-8 space-y-4">
              <span className="text-5xl">🍹</span>
              <h3 className="font-heading text-lg font-bold text-brand-dark">No Products Found</h3>
              <p className="text-sm text-brand-dark/50 max-w-sm mx-auto">We couldn't find any drinks matching your search or filters. Try adjusting them.</p>
              <button
                onClick={handleResetFilters}
                className="bg-brand-peach hover:bg-brand-peach-dark text-white text-xs font-bold px-6 py-3 rounded-full uppercase tracking-wider transition-colors"
              >
                Clear Filters
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                {products.map((product) => (
                  <ProductCard
                    key={product._id}
                    product={product}
                    onQuickView={setQuickViewProduct}
                  />
                ))}
              </div>

              {/* Pagination controls */}
              {pages > 1 && (
                <div className="flex justify-center items-center gap-4 mt-12">
                  <button
                    disabled={page === 1}
                    onClick={() => setPage((prev) => prev - 1)}
                    className="w-10 h-10 rounded-full border border-brand-clay-dark bg-white flex items-center justify-center disabled:opacity-40 disabled:cursor-not-allowed hover:bg-brand-clay-bg text-brand-dark transition-colors"
                  >
                    <ChevronLeft size={16} />
                  </button>
                  <span className="text-xs font-bold text-brand-dark uppercase tracking-wider">
                    Page {page} of {pages}
                  </span>
                  <button
                    disabled={page === pages}
                    onClick={() => setPage((prev) => prev + 1)}
                    className="w-10 h-10 rounded-full border border-brand-clay-dark bg-white flex items-center justify-center disabled:opacity-40 disabled:cursor-not-allowed hover:bg-brand-clay-bg text-brand-dark transition-colors"
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              )}
            </>
          )}
        </section>
      </div>

      {/* Quick View Modal Overlay */}
      {quickViewProduct && (
        <ProductQuickView
          product={quickViewProduct}
          onClose={() => setQuickViewProduct(null)}
        />
      )}
    </div>
  );
};

export default Shop;
