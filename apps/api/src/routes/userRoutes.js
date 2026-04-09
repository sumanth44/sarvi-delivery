const express = require('express');
const { getUsers, deleteUser, toggleFavorite } = require('../controllers/userController');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

router.get('/', protect, adminOnly, getUsers);
router.delete('/:id', protect, adminOnly, deleteUser);
router.patch('/favorites/:menuItemId', protect, toggleFavorite);

module.exports = router;
