const express = require('express');
const {
  getMenu,
  getCategories,
  createMenuItem,
  updateMenuItem,
  deleteMenuItem,
  reorderMenuItems
} = require('../controllers/menuController');
const { protect, adminOnly } = require('../middleware/auth');
const { upload } = require('../utils/upload');

const router = express.Router();

router.get('/', getMenu);
router.get('/categories', getCategories);
router.post('/', protect, adminOnly, upload.single('imageFile'), createMenuItem);
router.put('/:id', protect, adminOnly, upload.single('imageFile'), updateMenuItem);
router.delete('/:id', protect, adminOnly, deleteMenuItem);
router.patch('/reorder/all', protect, adminOnly, reorderMenuItems);

module.exports = router;
