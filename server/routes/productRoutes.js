import express from 'express';
import {
  getProducts,
  getProductBySlug,
  createProduct,
  updateProduct,
  deleteProduct,
  getCategories,
  createCategory
} from '../controllers/productController.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

// Category routes (must go before general /:id or /:slug endpoints!)
router.route('/categories')
  .get(getCategories)
  .post(protect, admin, createCategory);

router.route('/')
  .get(getProducts)
  .post(protect, admin, createProduct);

router.route('/:slug')
  .get(getProductBySlug);

router.route('/:id')
  .put(protect, admin, updateProduct)
  .delete(protect, admin, deleteProduct);

export default router;
