const express = require('express');
const { login, signup, me, oauthDemo } = require('../controllers/authController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.post('/signup', signup);
router.post('/login', login);
router.post('/oauth-demo', oauthDemo);
router.get('/me', protect, me);

module.exports = router;
