const Order = require('../models/Order');
const User = require('../models/User');

async function getDashboardStats(req, res) {
  const [totalOrders, totalUsers, recentOrders, revenueAgg] = await Promise.all([
    Order.countDocuments(),
    User.countDocuments({ role: 'customer' }),
    Order.find().sort({ createdAt: -1 }).limit(5),
    Order.aggregate([{ $group: { _id: null, total: { $sum: '$total' } } }])
  ]);

  return res.json({
    totalOrders,
    totalUsers,
    revenue: revenueAgg[0]?.total || 0,
    recentOrders
  });
}

module.exports = { getDashboardStats };
