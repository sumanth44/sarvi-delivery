const User = require('../models/User');

async function getUsers(req, res) {
  const users = await User.find({ role: 'customer' }).select('-password').sort({ createdAt: -1 });
  return res.json(users);
}

async function toggleFavorite(req, res) {
  const user = await User.findById(req.user._id);
  const existingIndex = user.favorites.findIndex((item) => item.toString() === req.params.menuItemId);

  if (existingIndex >= 0) {
    user.favorites.splice(existingIndex, 1);
  } else {
    user.favorites.push(req.params.menuItemId);
  }

  await user.save();
  await user.populate('favorites');
  return res.json(user.favorites);
}

async function deleteUser(req, res) {
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ message: 'User not found.' });
  await user.deleteOne();
  return res.json({ message: 'User removed successfully.' });
}

module.exports = { getUsers, deleteUser, toggleFavorite };
