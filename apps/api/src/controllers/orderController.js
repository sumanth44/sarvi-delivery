const { z } = require('zod');
const Order = require('../models/Order');
const MenuItem = require('../models/MenuItem');
const Coupon = require('../models/Coupon');
const SiteSettings = require('../models/SiteSettings');
const { computeFinalPrice } = require('../utils/helpers');

const orderSchema = z.object({
  items: z.array(
    z.object({
      menuItem: z.string(),
      quantity: z.number().min(1),
      notes: z.string().optional()
    })
  ),
  customer: z.object({
    name: z.string().min(2),
    phone: z.string().min(8),
    address: z.string().min(10)
  }),
  paymentMethod: z.enum(['cod', 'online']),
  couponCode: z.string().optional()
});

async function createOrder(req, res) {
  const payload = orderSchema.parse(req.body);
  const menuIds = payload.items.map((item) => item.menuItem);
  const menuItems = await MenuItem.find({ _id: { $in: menuIds } });

  const orderItems = payload.items.map((entry) => {
    const product = menuItems.find((item) => item._id.toString() === entry.menuItem);
    if (!product) throw new Error('One of the menu items could not be found.');
    const finalPrice = computeFinalPrice(product);
    return {
      menuItem: product._id,
      name: product.name,
      image: product.image,
      price: product.price,
      finalPrice,
      quantity: entry.quantity,
      notes: entry.notes
    };
  });

  const subtotal = orderItems.reduce((sum, item) => sum + item.finalPrice * item.quantity, 0);
  let discountAmount = 0;
  let couponCode = '';

  if (payload.couponCode) {
    const coupon = await Coupon.findOne({ code: payload.couponCode.toUpperCase(), active: true });
    if (coupon && subtotal >= coupon.minOrderValue) {
      couponCode = coupon.code;
      discountAmount =
        coupon.discountType === 'percent'
          ? Number(((subtotal * coupon.discountValue) / 100).toFixed(2))
          : coupon.discountValue;
    }
  }

  const discountedSubtotal = Math.max(0, subtotal - discountAmount);
  const settings = await SiteSettings.findOne({ singleton: 'default' });
  const deliveryFee =
    settings?.deliveryMode === 'free'
      ? 0
      : discountedSubtotal >= 45
        ? 0
        : Number(settings?.deliveryCharge ?? 4.99);
  const tax = Number((discountedSubtotal * 0.08).toFixed(2));
  const total = Number((discountedSubtotal + deliveryFee + tax).toFixed(2));
  const paymentStatus = payload.paymentMethod === 'online' ? 'paid' : 'pending';
  const orderStatus = paymentStatus === 'paid' ? 'preparing' : 'pending';

  const order = await Order.create({
    user: req.user._id,
    items: orderItems,
    customer: payload.customer,
    subtotal,
    discountAmount,
    couponCode,
    deliveryFee,
    tax,
    total,
    estimatedDeliveryMinutes: 35,
    paymentMethod: payload.paymentMethod,
    paymentStatus,
    orderStatus,
    transactionId: payload.paymentMethod === 'online' ? `TXN-${Date.now()}` : undefined,
    timeline: [
      { status: 'pending', note: 'Order created successfully.' },
      ...(orderStatus !== 'pending'
        ? [{ status: orderStatus, note: 'Payment confirmed and kitchen notified.' }]
        : [])
    ]
  });

  return res.status(201).json(order);
}

async function getMyOrders(req, res) {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
  return res.json(orders);
}

async function getAllOrders(req, res) {
  const query = {};
  const { status, date } = req.query;
  if (status && status !== 'all') query.orderStatus = status;
  if (date) {
    const start = new Date(date);
    start.setHours(0, 0, 0, 0);
    const end = new Date(date);
    end.setHours(23, 59, 59, 999);
    query.createdAt = { $gte: start, $lte: end };
  }
  const orders = await Order.find(query).populate('user', 'name email').sort({ createdAt: -1 });
  return res.json(orders);
}

async function updateOrderStatus(req, res) {
  const payload = z.object({
    orderStatus: z.enum(['pending', 'preparing', 'out-for-delivery', 'delivered']),
    paymentStatus: z.enum(['pending', 'paid']).optional()
  }).parse(req.body);

  const order = await Order.findById(req.params.id);
  if (!order) return res.status(404).json({ message: 'Order not found.' });

  if (payload.orderStatus !== order.orderStatus) {
    order.timeline.push({
      status: payload.orderStatus,
      note: `Order marked as ${payload.orderStatus.replaceAll('-', ' ')}.`
    });
  }

  order.orderStatus = payload.orderStatus;
  if (payload.paymentStatus) order.paymentStatus = payload.paymentStatus;
  await order.save();

  return res.json(order);
}

async function getPayments(req, res) {
  const orders = await Order.find({}, 'createdAt total paymentStatus paymentMethod transactionId customer orderStatus')
    .sort({ createdAt: -1 });
  return res.json(orders);
}

module.exports = {
  createOrder,
  getMyOrders,
  getAllOrders,
  updateOrderStatus,
  getPayments
};
