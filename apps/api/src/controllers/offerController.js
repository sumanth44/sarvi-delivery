const { z } = require('zod');
const Offer = require('../models/Offer');

const offerSchema = z.object({
  title: z.string().min(2),
  description: z.string().min(6),
  discountLabel: z.string().min(2),
  active: z.coerce.boolean().optional().default(true),
  priority: z.coerce.number().optional().default(0)
});

async function getOffers(req, res) {
  const query = req.query.active === 'true' ? { active: true } : {};
  const offers = await Offer.find(query).sort({ priority: -1, createdAt: -1 });
  return res.json(offers);
}

async function createOffer(req, res) {
  const payload = offerSchema.parse(req.body);
  const offer = await Offer.create(payload);
  return res.status(201).json(offer);
}

async function updateOffer(req, res) {
  const payload = offerSchema.partial().parse(req.body);
  const offer = await Offer.findByIdAndUpdate(req.params.id, { $set: payload }, { new: true });
  if (!offer) return res.status(404).json({ message: 'Offer not found.' });
  return res.json(offer);
}

async function deleteOffer(req, res) {
  const offer = await Offer.findById(req.params.id);
  if (!offer) return res.status(404).json({ message: 'Offer not found.' });
  await offer.deleteOne();
  return res.json({ message: 'Offer removed successfully.' });
}

module.exports = { getOffers, createOffer, updateOffer, deleteOffer };
