const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema(
  {
    menuItem: { type: mongoose.Schema.Types.ObjectId, ref: 'MenuItem', required: true },
    name: String,
    image: String,
    price: Number,
    finalPrice: Number,
    quantity: { type: Number, default: 1 },
    notes: String
  },
  { _id: false }
);

const timelineSchema = new mongoose.Schema(
  {
    status: { type: String, required: true },
    note: String,
    createdAt: { type: Date, default: Date.now }
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    items: [orderItemSchema],
    customer: {
      name: String,
      phone: String,
      address: String
    },
    subtotal: Number,
    discountAmount: { type: Number, default: 0 },
    couponCode: String,
    deliveryFee: Number,
    tax: Number,
    total: Number,
    estimatedDeliveryMinutes: Number,
    paymentMethod: { type: String, enum: ['cod', 'online'], default: 'cod' },
    paymentStatus: { type: String, enum: ['pending', 'paid'], default: 'pending' },
    orderStatus: {
      type: String,
      enum: ['pending', 'preparing', 'out-for-delivery', 'delivered'],
      default: 'pending'
    },
    transactionId: String,
    timeline: [timelineSchema]
  },
  { timestamps: true }
);

module.exports = mongoose.model('Order', orderSchema);
