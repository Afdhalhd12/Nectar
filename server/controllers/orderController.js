import Order from '../models/Order.js';
import Product from '../models/Product.js';
import Cart from '../models/Cart.js';
import Coupon from '../models/Coupon.js';
import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || 'mock_secret_key');

// @desc    Create checkout session (Stripe or Mock)
// @route   POST /api/orders/checkout
// @access  Private
export const createCheckoutSession = async (req, res) => {
  const { cartItems, shippingAddress, couponCode } = req.body;

  if (!cartItems || cartItems.length === 0) {
    return res.status(400).json({ message: 'No items in cart' });
  }

  try {
    // 1. Calculate prices and verify stock
    let itemsPrice = 0;
    const orderItems = [];

    for (const item of cartItems) {
      const product = await Product.findById(item.product._id || item.product);
      if (!product) {
        return res.status(404).json({ message: `Product not found: ${item.product.name}` });
      }

      if (product.stock < item.quantity) {
        return res.status(400).json({ message: `Insufficient stock for ${product.name}` });
      }

      const activePrice = product.discountPrice && product.discountPrice < product.price
        ? product.discountPrice
        : product.price;

      itemsPrice += activePrice * item.quantity;

      orderItems.push({
        product: product._id,
        name: product.name,
        image: product.images[0] || '',
        quantity: item.quantity,
        price: activePrice
      });
    }

    // 2. Coupon Validation
    let discountPrice = 0;
    let appliedCoupon = null;

    if (couponCode) {
      const coupon = await Coupon.findOne({ code: couponCode.toUpperCase(), isActive: true });
      if (coupon && coupon.expiryDate > new Date() && coupon.usageCount < coupon.usageLimit) {
        if (itemsPrice >= coupon.minPurchase) {
          appliedCoupon = coupon._id;
          if (coupon.discountType === 'percentage') {
            discountPrice = itemsPrice * (coupon.discountAmount / 100);
          } else {
            discountPrice = Math.min(coupon.discountAmount, itemsPrice);
          }
        }
      }
    }

    const shippingPrice = itemsPrice > 50 ? 0 : 5.99; // Free shipping over $50
    const taxPrice = parseFloat(((itemsPrice - discountPrice) * 0.08).toFixed(2)); // 8% sales tax
    const totalPrice = parseFloat((itemsPrice - discountPrice + shippingPrice + taxPrice).toFixed(2));

    // 3. Create database Order in 'Pending' state
    const order = new Order({
      user: req.user._id,
      orderItems,
      shippingAddress,
      itemsPrice: parseFloat(itemsPrice.toFixed(2)),
      shippingPrice,
      taxPrice,
      discountPrice: parseFloat(discountPrice.toFixed(2)),
      totalPrice,
      coupon: appliedCoupon
    });

    const isStripeConfigured = process.env.STRIPE_SECRET_KEY && !process.env.STRIPE_SECRET_KEY.includes('mock');
    
    if (isStripeConfigured) {
      // Real Stripe integration
      const lineItems = orderItems.map((item) => ({
        price_data: {
          currency: 'usd',
          product_data: {
            name: item.name,
            images: [item.image.startsWith('http') ? item.image : `${req.protocol}://${req.get('host')}${item.image}`].filter(Boolean)
          },
          unit_amount: Math.round(item.price * 100) // Stripe expects cents
        },
        quantity: item.quantity
      }));

      // Add tax & shipping as separate line items
      if (shippingPrice > 0) {
        lineItems.push({
          price_data: {
            currency: 'usd',
            product_data: { name: 'Shipping' },
            unit_amount: Math.round(shippingPrice * 100)
          },
          quantity: 1
        });
      }
      if (taxPrice > 0) {
        lineItems.push({
          price_data: {
            currency: 'usd',
            product_data: { name: 'Tax' },
            unit_amount: Math.round(taxPrice * 100)
          },
          quantity: 1
        });
      }
      if (discountPrice > 0) {
        // Stripe doesn't support negative price items directly. 
        // We'll apply it using a mock line item or Stripe's Coupon mechanism,
        // but for simplicity we'll create a line item with a discount name if possible,
        // or apply it on subtotal. Let's make it a discount item.
        // Actually, Stripe requires positive amounts, so we use discount/coupons,
        // or we just discount individual line items. To be simple and robust:
        // We will create a coupon on Stripe or recreate subtotal.
        // For local robustness, we can just subtract discount from subtotal,
        // but a line item is easiest. Let's do a Stripe Coupon:
        // Since Stripe has structured coupon management, creating a temporary Stripe Coupon is clean:
        // But Stripe also allows a mock session. Let's just create a custom Stripe coupon:
      }

      const sessionParams = {
        payment_method_types: ['card'],
        line_items: lineItems,
        mode: 'payment',
        success_url: `${process.env.CLIENT_URL || 'http://localhost:3000'}/checkout/success?session_id={CHECKOUT_SESSION_ID}&order_id=${order._id}`,
        cancel_url: `${process.env.CLIENT_URL || 'http://localhost:3000'}/cart`,
        metadata: {
          orderId: order._id.toString()
        }
      };

      if (discountPrice > 0) {
        // Create an ephemeral coupon on stripe
        const stripeCoupon = await stripe.coupons.create({
          amount_off: Math.round(discountPrice * 100),
          currency: 'usd',
          duration: 'once'
        });
        sessionParams.discounts = [{ coupon: stripeCoupon.id }];
      }

      const session = await stripe.checkout.sessions.create(sessionParams);
      
      order.stripeSessionId = session.id;
      await order.save();

      res.json({ url: session.url, orderId: order._id });
    } else {
      // Mock payment fallback flow
      order.stripeSessionId = `mock_session_${Date.now()}`;
      await order.save();
      
      // Send mock redirect URL to checkout success directly
      const mockSuccessUrl = `/checkout/success?session_id=${order.stripeSessionId}&order_id=${order._id}`;
      res.json({ url: mockSuccessUrl, isMock: true, orderId: order._id });
    }
  } catch (error) {
    console.error('Checkout error:', error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Confirm and pay order
// @route   POST /api/orders/confirm
// @access  Private
export const confirmOrder = async (req, res) => {
  const { orderId, sessionId } = req.body;

  try {
    const order = await Order.findById(orderId);

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    if (order.isPaid) {
      return res.json({ message: 'Order is already paid', order });
    }

    // Verify session match
    if (order.stripeSessionId !== sessionId) {
      return res.status(400).json({ message: 'Session ID mismatch' });
    }

    // Update order status to paid
    order.isPaid = true;
    order.paidAt = new Date();
    order.paymentResult = {
      id: sessionId,
      status: 'Paid',
      email_address: req.user.email
    };
    order.orderStatus = 'Processing';

    await order.save();

    // Deduct stocks
    for (const item of order.orderItems) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { stock: -item.quantity }
      });
    }

    // Increment coupon count
    if (order.coupon) {
      await Coupon.findByIdAndUpdate(order.coupon, {
        $inc: { usageCount: 1 }
      });
    }

    // Clear user cart
    await Cart.findOneAndDelete({ user: req.user._id });

    res.json({ message: 'Order paid and confirmed successfully', order });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get logged in user orders
// @route   GET /api/orders/myorders
// @access  Private
export const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get order by ID
// @route   GET /api/orders/:id
// @access  Private
export const getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id).populate('user', 'name email');

    if (order) {
      // Allow only the order owner or admin to access
      if (order.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
        return res.status(403).json({ message: 'Not authorized to view this order' });
      }
      res.json(order);
    } else {
      res.status(404).json({ message: 'Order not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all orders (Admin)
// @route   GET /api/orders
// @access  Private/Admin
export const getOrders = async (req, res) => {
  try {
    const orders = await Order.find({}).populate('user', 'id name').sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update order status and/or tracking
// @route   PUT /api/orders/:id/status
// @access  Private/Admin
export const updateOrderStatus = async (req, res) => {
  const { orderStatus, trackingNumber } = req.body;

  try {
    const order = await Order.findById(req.params.id);

    if (order) {
      order.orderStatus = orderStatus || order.orderStatus;
      if (trackingNumber !== undefined) {
        order.trackingNumber = trackingNumber;
      }

      if (orderStatus === 'Delivered') {
        order.isDelivered = true;
        order.deliveredAt = new Date();
      }

      const updatedOrder = await order.save();
      res.json(updatedOrder);
    } else {
      res.status(404).json({ message: 'Order not found' });
    }
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};
