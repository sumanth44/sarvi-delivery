const connectDb = require('../config/db');
const MenuItem = require('../models/MenuItem');
const seedDatabase = require('./seed');
const { slugify } = require('./helpers');

const REFERENCE_URL = 'https://sarvi-indian-cuisine-menu.netlify.app/';

const categoryImages = {
  soups: 'https://images.unsplash.com/photo-1547592166-23ac45744acd?auto=format&fit=crop&w=900&q=80',
  dosa: 'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=900&q=80',
  snacks: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=900&q=80',
  fastfood: 'https://images.unsplash.com/photo-1617622141675-d3005b9067c5?auto=format&fit=crop&w=900&q=80',
  'appetizers-veg': 'https://images.unsplash.com/photo-1633321702518-7feccafb94d5?auto=format&fit=crop&w=900&q=80',
  'appetizers-nonveg': 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=900&q=80',
  'curries-veg': 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=900&q=80',
  'curries-nonveg': 'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?auto=format&fit=crop&w=900&q=80',
  'biryani-veg': 'https://images.unsplash.com/photo-1701579231342-fcf4f0eddb8f?auto=format&fit=crop&w=900&q=80',
  'biryani-nonveg': 'https://images.unsplash.com/photo-1701579231305-d84d8af9a3fd?auto=format&fit=crop&w=900&q=80',
  pulao: 'https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=900&q=80',
  breads: 'https://images.unsplash.com/photo-1628294896516-4f5d8f7164ae?auto=format&fit=crop&w=900&q=80',
  sides: 'https://images.unsplash.com/photo-1517244683847-7456b63c5969?auto=format&fit=crop&w=900&q=80',
  desserts: 'https://images.unsplash.com/photo-1621939514649-280e2ee25f60?auto=format&fit=crop&w=900&q=80',
  beverages: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=900&q=80',
  'party-packs': 'https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=900&q=80'
};

function cleanText(value) {
  return value
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function categoryLabelToSlug(label, fallbackSlug) {
  if (fallbackSlug) return fallbackSlug;
  return slugify(label)
    .replace('appetizers-veg', 'appetizers-veg')
    .replace('appetizers-non-veg', 'appetizers-nonveg')
    .replace('curries-veg', 'curries-veg')
    .replace('curries-non-veg', 'curries-nonveg')
    .replace('biryani-veg', 'biryani-veg')
    .replace('biryani-non-veg', 'biryani-nonveg');
}

function inferType(categorySlug, itemName, explicitNonVeg) {
  if (explicitNonVeg) return 'non-veg';
  if (categorySlug.includes('nonveg')) return 'non-veg';
  if (/(chicken|mutton|fish|prawns|egg)/i.test(itemName)) return 'non-veg';
  return 'veg';
}

function buildDescription(name, categoryLabel) {
  return `${name} from SARVI's ${categoryLabel} selection, imported from the reference menu and ready for ordering.`;
}

function parseMenuCategories(html) {
  const blocks = [...html.matchAll(/<div class="menu-category" data-cat="([^"]+)">([\s\S]*?)<\/div>\s*<\/div>/g)];
  return blocks.map((match) => {
    const categorySlug = match[1];
    const block = match[2];
    const titleMatch = block.match(/<h2 class="cat-title">([\s\S]*?)<\/h2>/);
    const categoryLabel = cleanText(titleMatch?.[1] || categorySlug);
    const itemMatches = [...block.matchAll(/<div class="menu-item">([\s\S]*?)<\/div>/g)];
    const items = itemMatches.map((itemMatch, index) => {
      const itemHtml = itemMatch[1];
      const name = cleanText(itemHtml.match(/<span class="item-name">([\s\S]*?)<\/span>/)?.[1] || '');
      const priceText = cleanText(itemHtml.match(/<span class="item-price">\$?([\d.]+)<\/span>/)?.[1] || '0');
      const isNonVeg = /item-badge nonveg/.test(itemHtml);
      return {
        name,
        price: Number(priceText),
        type: inferType(categorySlug, name, isNonVeg),
        position: index
      };
    });
    return { categorySlug, categoryLabel, items };
  });
}

function parsePartyPacks(html) {
  const section = html.match(/<section class="party-packs"[\s\S]*?<div class="party-grid">([\s\S]*?)<\/div>\s*<\/div>\s*<\/section>/);
  if (!section) return [];
  return [...section[1].matchAll(/<div class="party-item">([\s\S]*?)<\/div>/g)].map((match, index) => {
    const name = cleanText(match[1].match(/<span class="party-name">([\s\S]*?)<\/span>/)?.[1] || '');
    const priceText = cleanText(match[1].match(/<span class="party-price">\$?([\d.]+)/)?.[1] || '0');
    return {
      name,
      price: Number(priceText),
      type: inferType('party-packs', name, false),
      position: index
    };
  });
}

async function fetchReferenceHtml() {
  const response = await fetch(REFERENCE_URL);
  if (!response.ok) {
    throw new Error(`Failed to fetch reference menu: ${response.status}`);
  }
  return response.text();
}

async function run() {
  await connectDb();
  await seedDatabase();

  const html = await fetchReferenceHtml();
  const categories = parseMenuCategories(html);
  const partyPacks = parsePartyPacks(html);

  const importedItems = categories.flatMap(({ categorySlug, categoryLabel, items }, categoryIndex) =>
    items.map((item, itemIndex) => ({
      name: item.name,
      slug: slugify(`${item.name}-${categorySlug}`),
      description: buildDescription(item.name, categoryLabel),
      price: item.price,
      category: categorySlug,
      image: categoryImages[categorySlug] || categoryImages['party-packs'],
      type: item.type,
      popular: /special|chef|hyd chicken dum biryani|paneer dosa|chicken 65|mutton biryani/i.test(item.name),
      weeklySpecial: categorySlug.includes('biryani') || itemIndex < 2,
      outOfStock: false,
      discountEnabled: /special|chef|hyd chicken dum biryani/i.test(item.name),
      discountType: /special|chef|hyd chicken dum biryani/i.test(item.name) ? 'percent' : null,
      discountValue: /special|chef|hyd chicken dum biryani/i.test(item.name) ? 10 : 0,
      spiceLevel: /65|karam|chilli|apollo|gongura|bezawada|mirchi/i.test(item.name) ? 'hot' : /butter|lassi|falooda|dessert/i.test(item.name) ? 'mild' : 'medium',
      prepTimeMinutes: categorySlug.includes('biryani') ? 35 : categorySlug === 'desserts' || categorySlug === 'beverages' ? 10 : 20,
      position: categoryIndex * 100 + item.position
    }))
  );

  const partyPackDocs = partyPacks.map((item, index) => ({
    name: `${item.name} Party Pack`,
    slug: slugify(`${item.name}-party-packs`),
    description: `${item.name} party pack imported from the SARVI reference site, ideal for group orders and celebrations.`,
    price: item.price,
    category: 'party-packs',
    image: categoryImages['party-packs'],
    type: item.type,
    popular: true,
    weeklySpecial: true,
    outOfStock: false,
    discountEnabled: false,
    discountType: null,
    discountValue: 0,
    spiceLevel: /mutton|gongura|bezawada/i.test(item.name) ? 'hot' : 'medium',
    prepTimeMinutes: 45,
    position: 5000 + index
  }));

  const allDocs = [...importedItems, ...partyPackDocs].filter((item) => item.name);

  await MenuItem.deleteMany({});
  await MenuItem.insertMany(allDocs);

  const categorySummary = await MenuItem.aggregate([
    { $group: { _id: '$category', count: { $sum: 1 } } },
    { $sort: { _id: 1 } }
  ]);

  console.log(`Imported ${allDocs.length} menu items from ${REFERENCE_URL}`);
  console.log(JSON.stringify(categorySummary, null, 2));
  process.exit(0);
}

run().catch((error) => {
  console.error(error);
  process.exit(1);
});
