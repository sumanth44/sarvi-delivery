const Coupon = require('../models/Coupon');

async function validateCoupon(req, res) {
  const { code, subtotal } = req.body;
  const coupon = await Coupon.findOne({ code: String(code || '').toUpperCase(), active: true });
  if (!coupon) return res.status(404).json({ message: 'Coupon not found.' });
  if (Number(subtotal) < coupon.minOrderValue) {
    return res.status(400).json({ message: `Minimum order value is $${coupon.minOrderValue}.` });
  }

  const discountAmount =
    coupon.discountType === 'percent'
      ? Number(((Number(subtotal) * coupon.discountValue) / 100).toFixed(2))
      : coupon.discountValue;

  return res.json({
    code: coupon.code,
    description: coupon.description,
    discountAmount
  });
}

module.exports = { validateCoupon };
