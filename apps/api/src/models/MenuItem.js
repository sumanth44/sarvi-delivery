const mongoose = require('mongoose');

const menuItemSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, trim: true },
    description: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    category: { type: String, required: true },
    image: { type: String, required: true },
    type: { type: String, enum: ['veg', 'non-veg'], default: 'veg' },
    popular: { type: Boolean, default: false },
    weeklySpecial: { type: Boolean, default: false },
    outOfStock: { type: Boolean, default: false },
    discountEnabled: { type: Boolean, default: false },
    discountType: { type: String, enum: ['percent', 'flat', null], default: null },
    discountValue: { type: Number, default: 0 },
    spiceLevel: { type: String, enum: ['mild', 'medium', 'hot'], default: 'medium' },
    prepTimeMinutes: { type: Number, default: 25 },
    position: { type: Number, default: 0 }
  },
  { timestamps: true }
);

menuItemSchema.virtual('finalPrice').get(function finalPrice() {
  if (!this.discountEnabled) return this.price;
  if (this.discountType === 'percent') {
    return Math.max(0, this.price - (this.price * this.discountValue) / 100);
  }
  if (this.discountType === 'flat') {
    return Math.max(0, this.price - this.discountValue);
  }
  return this.price;
});

menuItemSchema.set('toJSON', { virtuals: true });

module.exports = mongoose.model('MenuItem', menuItemSchema);
