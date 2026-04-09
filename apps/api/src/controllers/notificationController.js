const Order = require('../models/Order');

async function getNotifications(req, res) {
  const orders = await Order.find({ user: req.user._id }).sort({ updatedAt: -1 }).limit(5);
  const notifications = orders.map((order) => ({
    id: order._id,
    title: `Order ${order.orderStatus.replaceAll('-', ' ')}`,
    message: `Your order total of $${order.total.toFixed(2)} is currently ${order.orderStatus.replaceAll('-', ' ')}.`,
    createdAt: order.updatedAt
  }));
  return res.json(notifications);
}

module.exports = { getNotifications };
