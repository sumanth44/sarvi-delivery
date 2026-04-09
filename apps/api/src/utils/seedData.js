const { slugify } = require('./helpers');

const menuItems = [
  ['Royal Saffron Paneer Tikka', 'Charred cottage cheese with saffron yogurt glaze and smoked pepper dust.', 16.99, 'starters', 'veg', true, 'photo-1544025162-d76694265947'],
  ['Chef Special Chicken 65', 'Crispy southern-spiced chicken tossed in curry leaves, garlic, and green chili.', 17.99, 'starters', 'non-veg', true, 'photo-1603894584373-5ac82b2ae398'],
  ['Signature Butter Chicken', 'Velvety tomato-fenugreek gravy finished with cream and charcoal butter.', 19.99, 'main-course', 'non-veg', true, 'photo-1604908176997-125f25cc6f3d'],
  ['Nizam Vegetable Korma', 'Seasonal vegetables in an aromatic cashew and coconut curry.', 17.49, 'main-course', 'veg', false, 'photo-1631452180519-c014fe946bc7'],
  ['Dum Hyderabadi Biryani', 'Long-grain basmati layered with saffron, herbs, and slow-cooked chicken.', 21.99, 'biryani', 'non-veg', true, 'photo-1701579231305-d84d8af9a3fd'],
  ['Gongura Paneer Biryani', 'Tangy gongura leaf biryani with paneer, fried onions, and mint.', 19.49, 'biryani', 'veg', false, 'photo-1701579231342-fcf4f0eddb8f'],
  ['Laccha Paratha Basket', 'Flaky layered breads with whipped garlic butter and mint chutney.', 8.99, 'breads', 'veg', false, 'photo-1628294896516-4f5d8f7164ae'],
  ['Rose Falooda Royale', 'Silky kulfi, basil seeds, rose milk, vermicelli, and pistachio dust.', 9.99, 'desserts', 'veg', false, 'photo-1621939514649-280e2ee25f60'],
  ['Smoked Masala Soda', 'Sparkling lime soda with black salt, mint, and roasted cumin.', 4.99, 'drinks', 'veg', false, 'photo-1513558161293-cdaf765ed2fd'],
  ['Mango Lassi Supreme', 'Creamy Alphonso mango yogurt cooler with saffron and cardamom.', 5.99, 'drinks', 'veg', true, 'photo-1626200419199-391ae4be7a41']
].map(([name, description, price, category, type, popular, assetId], index) => ({
  name,
  slug: slugify(name),
  description,
  price,
  category,
  image: `https://images.unsplash.com/${assetId}?auto=format&fit=crop&w=900&q=80`,
  type,
  popular,
  weeklySpecial: index < 4,
  outOfStock: false,
  discountEnabled: popular,
  discountType: popular ? 'percent' : null,
  discountValue: popular ? 10 : 0,
  prepTimeMinutes: 20 + index * 2,
  spiceLevel: index % 3 === 0 ? 'hot' : index % 2 === 0 ? 'medium' : 'mild',
  position: index
}));

const coupons = [
  {
    code: 'SARVI10',
    description: '10% off on orders above $40',
    discountType: 'percent',
    discountValue: 10,
    minOrderValue: 40
  },
  {
    code: 'WELCOME5',
    description: '$5 off on your first premium order',
    discountType: 'flat',
    discountValue: 5,
    minOrderValue: 30
  }
];

const offers = [
  {
    title: 'Royal Launch Offer',
    description: 'Enjoy a premium launch saving on selected signatures and family orders.',
    discountLabel: 'Up to 15% Off',
    priority: 2
  },
  {
    title: 'Biryani Night',
    description: 'Chef-selected biryani specials with complimentary beverage pairing on qualifying carts.',
    discountLabel: 'Free Drink',
    priority: 1
  }
];

const siteSettings = {
  deliveryMode: 'paid',
  deliveryCharge: 4.99,
  offerPopupEnabled: true,
  weeklySpecialTitle: 'Weekly Specials',
  weeklySpecialSubtitle: 'Chef curated luxury picks refreshed from the admin control panel.'
};

module.exports = { menuItems, coupons, offers, siteSettings };
