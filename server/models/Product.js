import mongoose from 'mongoose';

const nutritionSchema = new mongoose.Schema({
  calories: { type: Number, default: 0 },
  sugar: { type: Number, default: 0 }, // in grams
  carbs: { type: Number, default: 0 }, // in grams
  fat: { type: Number, default: 0 }, // in grams
  protein: { type: Number, default: 0 } // in grams
});

const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  slug: { type: String, required: true, unique: true },
  description: { type: String, required: true },
  shortDescription: { type: String },
  price: { type: Number, required: true, default: 0 },
  discountPrice: { type: Number, default: 0 },
  stock: { type: Number, required: true, default: 0 },
  sku: { type: String, unique: true },
  images: [{ type: String }],
  category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
  ingredients: [{ type: String }],
  nutrition: nutritionSchema,
  status: { type: String, enum: ['draft', 'active'], default: 'active' },
  rating: { type: Number, default: 0 },
  numReviews: { type: Number, default: 0 },
  themeColor: { type: String, default: 'peach' }, // peach, mint, lavender, lemon
  flavorProfile: { type: String } // e.g. "Sweet, Zesty, Herbal"
}, { timestamps: true });

const Product = mongoose.model('Product', productSchema);
export default Product;
