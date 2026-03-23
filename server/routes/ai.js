const express = require('express');
const router  = express.Router();
const rateLimit = require('express-rate-limit');
const { protect } = require('../middleware/auth');
const { chat, nutrition, dailyTip, recommendations } = require('../controllers/aiController');

// AI routes are rate limited — 20 requests per minute per user
const aiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 20,
  keyGenerator: (req) => req.user?._id?.toString() || req.ip,
  message: {
    success: false,
    error: {
      code: 'RATE_LIMITED',
      message: 'Too many AI requests. Please wait a moment before trying again.',
    },
  },
  standardHeaders: true,
  legacyHeaders: false,
});

router.use(protect);

router.post('/chat',      aiLimiter, chat);
router.post('/nutrition', aiLimiter, nutrition);
router.get('/tip',             dailyTip);
router.get('/recommendations', aiLimiter, recommendations);

module.exports = router;
