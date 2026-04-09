const { z } = require('zod');
const MenuItem = require('../models/MenuItem');
const { slugify, computeFinalPrice } = require('../utils/helpers');
const { uploadImage } = require('../utils/upload');

const menuSchema = z.object({
  name: z.string().min(2),
  description: z.string().min(10),
  price: z.coerce.number().min(0),
  category: z.string().min(2),
  type: z.enum(['veg', 'non-veg']),
  popular: z.coerce.boolean().optional().default(false),
  weeklySpecial: z.coerce.boolean().optional().default(false),
  outOfStock: z.coerce.boolean().optional().default(false),
  discountEnabled: z.coerce.boolean().optional().default(false),
  discountType: z.enum(['percent', 'flat']).nullable().optional(),
  discountValue: z.coerce.number().optional().default(0),
  spiceLevel: z.enum(['mild', 'medium', 'hot']).optional().default('medium'),
  prepTimeMinutes: z.coerce.number().optional().default(25)
});

async function getMenu(req, res) {
  const { category, type, search, minPrice, maxPrice, popular, weeklySpecial } = req.query;
  const query = {};

  if (category && category !== 'all') query.category = category;
  if (type && type !== 'all') query.type = type;
  if (popular === 'true') query.popular = true;
  if (weeklySpecial === 'true') query.weeklySpecial = true;
  if (search) query.name = { $regex: search, $options: 'i' };
  if (minPrice || maxPrice) {
    query.price = {};
    if (minPrice) query.price.$gte = Number(minPrice);
    if (maxPrice) query.price.$lte = Number(maxPrice);
  }

  const items = await MenuItem.find(query).sort({ position: 1, createdAt: 1 });
  return res.json(items.map((item) => ({ ...item.toJSON(), finalPrice: computeFinalPrice(item) })));
}

async function getCategories(req, res) {
  const categories = await MenuItem.distinct('category');
  return res.json(categories);
}

async function createMenuItem(req, res) {
  const payload = menuSchema.parse(req.body);
  const image = req.file
    ? await uploadImage(req.file.buffer, slugify(payload.name))
    : req.body.image;

  const item = await MenuItem.create({
    ...payload,
    image,
    slug: slugify(payload.name),
    discountType: payload.discountEnabled ? payload.discountType : null,
    discountValue: payload.discountEnabled ? payload.discountValue : 0,
    position: Number(req.body.position || 0)
  });

  return res.status(201).json(item);
}

async function updateMenuItem(req, res) {
  const payload = menuSchema.partial().parse(req.body);
  const item = await MenuItem.findById(req.params.id);

  if (!item) return res.status(404).json({ message: 'Menu item not found.' });

  if (req.file) {
    payload.image = await uploadImage(req.file.buffer, slugify(payload.name || item.name));
  }

  if (payload.name && payload.name !== item.name) {
    payload.slug = slugify(payload.name);
  }

  Object.assign(item, payload);
  await item.save();

  return res.json(item);
}

async function deleteMenuItem(req, res) {
  const item = await MenuItem.findById(req.params.id);
  if (!item) return res.status(404).json({ message: 'Menu item not found.' });
  await item.deleteOne();
  return res.json({ message: 'Item removed successfully.' });
}

async function reorderMenuItems(req, res) {
  const payload = z.object({
    orderedIds: z.array(z.string()).min(1)
  }).parse(req.body);

  await Promise.all(
    payload.orderedIds.map((id, index) =>
      MenuItem.findByIdAndUpdate(id, { position: index }, { new: true })
    )
  );

  return res.json({ message: 'Menu reordered successfully.' });
}

module.exports = {
  getMenu,
  getCategories,
  createMenuItem,
  updateMenuItem,
  deleteMenuItem,
  reorderMenuItems
};
