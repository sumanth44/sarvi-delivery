const { z } = require('zod');
const SiteSettings = require('../models/SiteSettings');

const settingsSchema = z.object({
  deliveryMode: z.enum(['free', 'paid']).optional(),
  deliveryCharge: z.coerce.number().min(0).optional(),
  offerPopupEnabled: z.coerce.boolean().optional(),
  weeklySpecialTitle: z.string().min(2).optional(),
  weeklySpecialSubtitle: z.string().min(10).optional()
});

async function getSettings(req, res) {
  const settings = await SiteSettings.findOne({ singleton: 'default' });
  return res.json(settings);
}

async function updateSettings(req, res) {
  const payload = settingsSchema.parse(req.body);
  const settings = await SiteSettings.findOneAndUpdate(
    { singleton: 'default' },
    { $set: payload },
    { new: true, upsert: true }
  );
  return res.json(settings);
}

module.exports = { getSettings, updateSettings };
