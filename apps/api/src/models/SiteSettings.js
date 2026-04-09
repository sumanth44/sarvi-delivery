const mongoose = require('mongoose');

const siteSettingsSchema = new mongoose.Schema(
  {
    singleton: { type: String, default: 'default', unique: true },
    deliveryMode: { type: String, enum: ['free', 'paid'], default: 'paid' },
    deliveryCharge: { type: Number, default: 4.99 },
    offerPopupEnabled: { type: Boolean, default: true },
    weeklySpecialTitle: { type: String, default: 'Weekly Specials' },
    weeklySpecialSubtitle: {
      type: String,
      default: 'Handpicked dishes, limited-time chef selections, and signature flavors from the SARVI kitchen.'
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('SiteSettings', siteSettingsSchema);
