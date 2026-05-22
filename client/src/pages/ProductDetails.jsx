import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, Heart, Plus, Minus, Star, ChevronDown, Sparkles } from 'lucide-react';
import axios from 'axios';
import { useCart } from '../context/CartContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import ProductCard from '../components/ProductCard.jsx';
import Skeleton from '../components/Skeleton.jsx';

export const ProductDetails = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { addToCart, setCartOpen } = useCart();
  const { isAuthenticated, user } = useAuth();

  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Local state controls
  const [quantity, setQuantity] = useState(1);
  const [nutritionOpen, setNutritionOpen] = useState(false);
  const [ingredientsOpen, setIngredientsOpen] = useState(false);

  // Review Form state
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewError, setReviewError] = useState('');

  const fetchDetails = async () => {
    setLoading(true);
    setError('');
    try {
      // 1. Fetch Product
      const { data } = await axios.get(`/api/products/${slug}`);
      setProduct(data);

      // 2. Fetch Reviews
      const reviewRes = await axios.get(`/api/reviews/product/${data._id}`);
      setReviews(reviewRes.data);

      // 3. Fetch Recommendations matching category
      const recommendRes = await axios.get('/api/products', {
        params: { category: data.category?._id || data.category, pageSize: 3 }
      });
      setRecommendations(
        recommendRes.data.products.filter((p) => p._id !== data._id)
      );
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch product details');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDetails();
  }, [slug]);

  const handleAdd = () => {
    addToCart(product, quantity);
    setCartOpen(true);
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setReviewSubmitting(true);
    setReviewError('');

    try {
      await axios.post('/api/reviews', {
        rating: reviewRating,
        title: reviewTitle,
        comment: reviewComment,
        productId: product._id
      });

      window.showToast('Review posted successfully!', 'success');
      setReviewTitle('');
      setReviewComment('');
      // Reload reviews
      const { data } = await axios.get(`/api/reviews/product/${product._id}`);
      setReviews(data);
    } catch (err) {
      setReviewError(err.response?.data?.message || 'Failed to submit review');
    } finally {
      setReviewSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="pt-28 pb-20 px-6 max-w-7xl mx-auto space-y-12">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          <div className="w-full aspect-[4/5] bg-brand-clay-dark/40 rounded-4xl animate-pulse" />
          <div className="space-y-6">
            <div className="h-8 w-1/3 bg-brand-clay-dark/40 rounded-lg animate-pulse" />
            <div className="h-12 w-3/4 bg-brand-clay-dark/40 rounded-lg animate-pulse" />
            <div className="h-20 w-full bg-brand-clay-dark/40 rounded-lg animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="pt-32 pb-20 px-6 text-center space-y-4">
        <span className="text-5xl">🍹</span>
        <h2 className="text-2xl font-bold font-heading text-brand-dark">Product Not Found</h2>
        <p className="text-sm text-brand-dark/50">{error || 'Looks like this beverage does not exist.'}</p>
        <Link
          to="/shop"
          className="inline-block bg-brand-peach hover:bg-brand-peach-dark text-white font-bold px-6 py-3 rounded-full text-xs uppercase tracking-wider"
        >
          Back To Shop
        </Link>
      </div>
    );
  }

  // Setup color themes
  const colorThemes = {
    peach: 'from-[#FFD8C9] to-[#FFAB8B]',
    mint: 'from-[#D4F3E0] to-[#9AE4B6]',
    lavender: 'from-[#EBE5FC] to-[#C9BAFA]',
    lemon: 'from-[#FFFCE0] to-[#F7EA9E]'
  };
  const gradient = colorThemes[product.themeColor] || colorThemes.peach;

  return (
    <div className="pt-28 pb-20 px-6 max-w-7xl mx-auto space-y-16">
      {/* Product Detail Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
        {/* Left Gallery Display */}
        <div className={`w-full aspect-[4/5] rounded-[3rem] bg-gradient-to-tr ${gradient} flex items-center justify-center p-12 relative border border-brand-clay-dark/30 shadow-2xl`}>
          {/* Magnified can */}
          <div className="relative w-44 h-72 rounded-3xl shadow-2xl bg-gradient-to-b from-white via-neutral-100 to-neutral-200 border border-neutral-300 overflow-hidden flex flex-col justify-between py-6 items-center">
            <div className="absolute top-0 w-full h-3 bg-gradient-to-r from-neutral-300 via-neutral-200 to-neutral-400 border-b border-neutral-300" />
            <div className={`w-36 h-48 rounded-2xl bg-gradient-to-tr ${gradient} flex flex-col items-center justify-center p-4 text-center border border-white/40 shadow-inner`}>
              <span className="text-xs uppercase font-extrabold tracking-widest text-brand-dark opacity-60">Nectar</span>
              <span className="text-lg font-black font-heading text-brand-dark leading-tight mt-2">{product.name}</span>
            </div>
            <span className="text-[10px] tracking-widest font-extrabold uppercase text-neutral-400">12 FL OZ</span>
            <div className="absolute bottom-0 w-full h-3 bg-gradient-to-r from-neutral-400 via-neutral-300 to-neutral-500" />
          </div>
        </div>

        {/* Right Info pane */}
        <div className="space-y-6">
          <div>
            <span className="text-xs uppercase font-extrabold tracking-widest text-brand-peach">
              {product.flavorProfile}
            </span>
            <h1 className="text-4xl md:text-5xl font-black font-heading tracking-tight text-brand-dark mt-1">
              {product.name}
            </h1>
          </div>

          {/* Rating */}
          <div className="flex items-center gap-2">
            <div className="flex text-amber-400">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  size={16}
                  fill={i < Math.round(product.rating) ? 'currentColor' : 'none'}
                  className={i < Math.round(product.rating) ? '' : 'text-neutral-300'}
                />
              ))}
            </div>
            <span className="text-xs font-bold text-brand-dark/50">
              {product.rating.toFixed(1)} ({product.numReviews} Reviews)
            </span>
          </div>

          <div className="flex items-baseline gap-2.5">
            {product.discountPrice > 0 ? (
              <>
                <span className="text-3xl font-black font-heading text-brand-dark">${product.discountPrice.toFixed(2)}</span>
                <span className="text-sm line-through text-brand-dark/40 font-semibold">${product.price.toFixed(2)}</span>
              </>
            ) : (
              <span className="text-3xl font-black font-heading text-brand-dark">${product.price.toFixed(2)}</span>
            )}
          </div>

          <p className="text-brand-dark/70 text-sm leading-relaxed">{product.description}</p>

          {/* Quantity selector & Add trigger */}
          <div className="flex items-center gap-4 pt-4 border-t border-brand-clay-dark/60">
            <div className="flex items-center border border-brand-clay-dark rounded-full bg-white overflow-hidden">
              <button
                onClick={() => setQuantity((prev) => Math.max(1, prev - 1))}
                className="p-3 text-brand-dark hover:bg-brand-clay-bg transition-colors"
              >
                <Minus size={14} />
              </button>
              <span className="px-4 font-bold font-heading text-brand-dark text-sm">{quantity}</span>
              <button
                onClick={() => setQuantity((prev) => prev + 1)}
                className="p-3 text-brand-dark hover:bg-brand-clay-bg transition-colors"
              >
                <Plus size={14} />
              </button>
            </div>

            <button
              onClick={handleAdd}
              className="flex-1 bg-brand-dark hover:bg-brand-peach text-white py-4.5 rounded-full font-bold font-heading text-xs uppercase tracking-widest flex items-center justify-center gap-2 transition-transform active:scale-98"
            >
              <ShoppingCart size={16} />
              Add to Basket
            </button>
          </div>

          {/* Collapsible Info Cards */}
          <div className="space-y-3 pt-6">
            {/* Ingredients */}
            <div className="border border-brand-clay-dark rounded-2xl bg-white overflow-hidden">
              <button
                onClick={() => setIngredientsOpen(!ingredientsOpen)}
                className="w-full px-6 py-4 flex items-center justify-between font-heading font-bold text-sm text-brand-dark"
              >
                <span>INGREDIENTS LIST</span>
                <ChevronDown size={16} className={`transform transition-transform ${ingredientsOpen ? 'rotate-180' : ''}`} />
              </button>
              {ingredientsOpen && (
                <div className="px-6 pb-4 text-xs leading-relaxed text-brand-dark/70 border-t border-brand-clay-dark/40 pt-3">
                  {product.ingredients?.join(', ')}
                </div>
              )}
            </div>

            {/* Nutrition facts */}
            <div className="border border-brand-clay-dark rounded-2xl bg-white overflow-hidden">
              <button
                onClick={() => setNutritionOpen(!nutritionOpen)}
                className="w-full px-6 py-4 flex items-center justify-between font-heading font-bold text-sm text-brand-dark"
              >
                <span>NUTRITIONAL INFORMATION</span>
                <ChevronDown size={16} className={`transform transition-transform ${nutritionOpen ? 'rotate-180' : ''}`} />
              </button>
              {nutritionOpen && (
                <div className="px-6 pb-4 border-t border-brand-clay-dark/40 pt-3">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
                    <div className="bg-brand-clay-bg/40 p-3 rounded-xl border border-brand-clay-dark/40">
                      <span className="block font-bold text-brand-dark text-sm">{product.nutrition?.calories}</span>
                      <span className="text-[10px] uppercase font-bold text-neutral-400 tracking-wider">Calories</span>
                    </div>
                    <div className="bg-brand-clay-bg/40 p-3 rounded-xl border border-brand-clay-dark/40">
                      <span className="block font-bold text-brand-dark text-sm">{product.nutrition?.sugar}g</span>
                      <span className="text-[10px] uppercase font-bold text-neutral-400 tracking-wider">Sugars</span>
                    </div>
                    <div className="bg-brand-clay-bg/40 p-3 rounded-xl border border-brand-clay-dark/40">
                      <span className="block font-bold text-brand-dark text-sm">{product.nutrition?.carbs}g</span>
                      <span className="text-[10px] uppercase font-bold text-neutral-400 tracking-wider">Carbs</span>
                    </div>
                    <div className="bg-brand-clay-bg/40 p-3 rounded-xl border border-brand-clay-dark/40">
                      <span className="block font-bold text-brand-dark text-sm">{product.nutrition?.fat}g</span>
                      <span className="text-[10px] uppercase font-bold text-neutral-400 tracking-wider">Fat</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Reviews Panel */}
      <section className="bg-brand-clay-bg border border-brand-clay-dark rounded-4xl p-8 space-y-8">
        <h3 className="font-heading font-bold text-xl text-brand-dark uppercase tracking-wide">
          Sippers Feedback
        </h3>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Write a Review box */}
          <div className="lg:col-span-1 bg-white border border-brand-clay-dark p-6 rounded-3xl h-fit space-y-4">
            <h4 className="font-heading font-bold text-brand-dark uppercase text-sm tracking-wide flex items-center gap-1.5">
              <Sparkles size={16} className="text-brand-peach" /> Leave a Review
            </h4>

            {isAuthenticated ? (
              <form onSubmit={handleReviewSubmit} className="space-y-4">
                {/* Rating select */}
                <div>
                  <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider block mb-1">
                    Rating
                  </label>
                  <select
                    value={reviewRating}
                    onChange={(e) => setReviewRating(Number(e.target.value))}
                    className="w-full text-xs font-semibold px-4 py-2.5 rounded-full border border-brand-clay-dark focus:outline-none focus:border-brand-peach bg-brand-cream"
                  >
                    <option value="5">5 Stars — Excellent</option>
                    <option value="4">4 Stars — Very Good</option>
                    <option value="3">3 Stars — Average</option>
                    <option value="2">2 Stars — Poor</option>
                    <option value="1">1 Star — Terrible</option>
                  </select>
                </div>

                {/* Title */}
                <div>
                  <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider block mb-1">
                    Review Title
                  </label>
                  <input
                    type="text"
                    required
                    value={reviewTitle}
                    onChange={(e) => setReviewTitle(e.target.value)}
                    placeholder="e.g. Incredibly refreshing!"
                    className="w-full text-xs font-semibold px-4 py-2.5 rounded-full border border-brand-clay-dark focus:outline-none focus:border-brand-peach bg-brand-cream"
                  />
                </div>

                {/* Comment */}
                <div>
                  <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider block mb-1">
                    Comments
                  </label>
                  <textarea
                    required
                    rows="3"
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    placeholder="Write details..."
                    className="w-full text-xs font-semibold px-4 py-3 rounded-2xl border border-brand-clay-dark focus:outline-none focus:border-brand-peach bg-brand-cream"
                  />
                </div>

                {reviewError && <p className="text-red-500 text-xs font-semibold">{reviewError}</p>}

                <button
                  type="submit"
                  disabled={reviewSubmitting}
                  className="w-full bg-brand-dark hover:bg-brand-peach text-white py-3 rounded-full text-xs font-bold uppercase tracking-wider transition-colors disabled:opacity-55"
                >
                  {reviewSubmitting ? 'Posting...' : 'Post Review'}
                </button>
              </form>
            ) : (
              <div className="text-center py-4 space-y-3">
                <p className="text-xs text-brand-dark/50 font-semibold">Please sign in to share your thoughts.</p>
                <Link
                  to="/login"
                  className="inline-block bg-brand-peach text-white px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider"
                >
                  Login Now
                </Link>
              </div>
            )}
          </div>

          {/* List reviews */}
          <div className="lg:col-span-2 space-y-4 max-h-[500px] overflow-y-auto pr-2">
            {reviews.length === 0 ? (
              <div className="text-center py-10 bg-white border border-brand-clay-dark rounded-3xl p-6">
                <p className="text-sm font-semibold text-brand-dark/50">No reviews yet. Be the first to review Lumina Blossom!</p>
              </div>
            ) : (
              reviews.map((rev) => (
                <div key={rev._id} className="bg-white border border-brand-clay-dark p-6 rounded-3xl space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="block font-heading font-extrabold text-sm text-brand-dark">{rev.title || 'Review'}</span>
                      <span className="text-[10px] font-bold text-neutral-400">By {rev.name || rev.user?.name}</span>
                    </div>
                    {/* Stars count */}
                    <div className="flex text-amber-400">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          size={12}
                          fill={i < rev.rating ? 'currentColor' : 'none'}
                          className={i < rev.rating ? '' : 'text-neutral-200'}
                        />
                      ))}
                    </div>
                  </div>
                  <p className="text-xs text-brand-dark/70 leading-relaxed font-medium">{rev.comment}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Recommendations Carousel */}
      {recommendations.length > 0 && (
        <section className="space-y-8">
          <h3 className="font-heading font-bold text-2xl text-brand-dark uppercase tracking-tight">
            Matching Recommendations
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8">
            {recommendations.map((prod) => (
              <ProductCard key={prod._id} product={prod} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

export default ProductDetails;
