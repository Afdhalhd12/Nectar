import Order from '../models/Order.js';
import User from '../models/User.js';
import Product from '../models/Product.js';

// @desc    Get dashboard metrics (sales, user counts, daily graph data)
// @route   GET /api/admin/stats
// @access  Private/Admin
export const getDashboardStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments({ role: 'user' });
    const totalProducts = await Product.countDocuments({});

    // Paid orders aggregation
    const paidOrders = await Order.find({ isPaid: true });
    const totalSales = paidOrders.reduce((acc, order) => acc + order.totalPrice, 0);
    const totalOrders = await Order.countDocuments({});

    // Sales by status counts
    const pendingOrdersCount = await Order.countDocuments({ orderStatus: 'Pending' });
    const processingOrdersCount = await Order.countDocuments({ orderStatus: 'Processing' });
    const shippedOrdersCount = await Order.countDocuments({ orderStatus: 'Shipped' });
    const deliveredOrdersCount = await Order.countDocuments({ orderStatus: 'Delivered' });

    // Last 7 days sales aggregation
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const dailySalesAggregate = await Order.aggregate([
      {
        $match: {
          isPaid: true,
          createdAt: { $gte: sevenDaysAgo }
        }
      },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
          sales: { $sum: "$totalPrice" },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    // Format for easy charting
    const last7DaysData = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];

      const found = dailySalesAggregate.find((item) => item._id === dateStr);
      last7DaysData.push({
        date: dateStr,
        sales: found ? parseFloat(found.sales.toFixed(2)) : 0,
        orders: found ? found.count : 0
      });
    }

    res.json({
      summary: {
        totalUsers,
        totalProducts,
        totalSales: parseFloat(totalSales.toFixed(2)),
        totalOrders
      },
      orderStatuses: {
        pending: pendingOrdersCount,
        processing: processingOrdersCount,
        shipped: shippedOrdersCount,
        delivered: deliveredOrdersCount
      },
      salesHistory: last7DaysData
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
