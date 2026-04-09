const User = require('../models/User');
const MenuItem = require('../models/MenuItem');
const Coupon = require('../models/Coupon');
const Offer = require('../models/Offer');
const SiteSettings = require('../models/SiteSettings');
const env = require('../config/env');
const { menuItems, coupons, offers, siteSettings } = require('./seedData');

async function seedDatabase() {
  const admin = await User.findOne({ email: env.adminEmail });
  if (!admin) {
    await User.create({
      name: 'SARVI Admin',
      email: env.adminEmail,
      phone: '+1 416-413-9813',
      password: env.adminPassword,
      role: 'admin'
    });
  }

  const menuCount = await MenuItem.countDocuments();
  if (!menuCount) {
    await MenuItem.insertMany(menuItems);
  }

  const couponCount = await Coupon.countDocuments();
  if (!couponCount) {
    await Coupon.insertMany(coupons);
  }

  const offerCount = await Offer.countDocuments();
  if (!offerCount) {
    await Offer.insertMany(offers);
  }

  const settings = await SiteSettings.findOne({ singleton: 'default' });
  if (!settings) {
    await SiteSettings.create({ singleton: 'default', ...siteSettings });
  }
}

module.exports = seedDatabase;
