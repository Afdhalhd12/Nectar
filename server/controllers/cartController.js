import Cart from '../models/Cart.js';

// @desc    Get user's cart
// @route   GET /api/cart
// @access  Private
export const getCart = async (req, res) => {
  try {
    let cart = await Cart.findOne({ user: req.user._id }).populate('items.product');

    if (!cart) {
      cart = await Cart.create({ user: req.user._id, items: [] });
    }

    res.json(cart);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update user's cart (sync local storage with database)
// @route   POST /api/cart
// @access  Private
export const updateCart = async (req, res) => {
  const { items } = req.body; // Array of { product: productId, quantity: number }

  try {
    let cart = await Cart.findOne({ user: req.user._id });

    if (!cart) {
      cart = new Cart({ user: req.user._id, items });
    } else {
      cart.items = items;
    }

    await cart.save();
    const updatedCart = await Cart.findOne({ user: req.user._id }).populate('items.product');

    res.json(updatedCart);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
