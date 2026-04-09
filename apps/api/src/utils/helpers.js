function slugify(value) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function computeFinalPrice(item) {
  if (!item.discountEnabled) return item.price;
  if (item.discountType === 'percent') {
    return Number((item.price - (item.price * item.discountValue) / 100).toFixed(2));
  }
  if (item.discountType === 'flat') {
    return Number(Math.max(0, item.price - item.discountValue).toFixed(2));
  }
  return item.price;
}

module.exports = { slugify, computeFinalPrice };
