const { chatWithAI, getNutritionAdvice, getDailyTip } = require('../services/aiService');
const Weight  = require('../models/Weight');
const Journal = require('../models/Journal');

// POST /api/ai/chat
async function chat(req, res, next) {
  try {
    const { message, history } = req.body;

    if (!message || !message.trim()) {
      return res.status(400).json({
        success: false,
        error: { code: 'MISSING_FIELDS', message: 'Message is required' },
      });
    }

    // Build user context from latest data
    const [latestWeight, latestJournal] = await Promise.all([
      Weight.findOne({ userId: req.user._id, deletedAt: null }).sort({ recordedAt: -1 }),
      Journal.findOne({ userId: req.user._id, deletedAt: null }).sort({ createdAt: -1 }),
    ]);

    const userContext = {
      trimester:   req.user.trimester || 1,
      lastWeight:  latestWeight?.value || null,
      weightUnit:  req.user.weightUnit || 'kg',
      lastEmotion: latestJournal?.emotion || null,
    };

    const response = await chatWithAI({
      message: message.trim(),
      history: history || [],
      userContext,
    });

    res.json({ success: true, data: { response } });
  } catch (error) {
    next(error);
  }
}

// POST /api/ai/nutrition
async function nutrition(req, res, next) {
  try {
    const user = req.user;

    if (!user.height || !user.age) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'INCOMPLETE_PROFILE',
          message: 'Please complete your profile (height and age) to get personalised nutrition advice.',
        },
      });
    }

    // Get latest weight
    const latestWeight = await Weight.findOne({
      userId: user._id,
      deletedAt: null,
    }).sort({ recordedAt: -1 });

    const advice = await getNutritionAdvice({
      weight:               latestWeight?.value || null,
      height:               user.height,
      trimester:            user.trimester || 1,
      unit:                 user.weightUnit || 'kg',
      dietaryRestrictions:  user.dietaryRestrictions || ['none'],
    });

    res.json({ success: true, data: { advice } });
  } catch (error) {
    next(error);
  }
}

// GET /api/ai/tip
async function dailyTip(req, res, next) {
  try {
    const trimester = req.user.trimester || 1;
    const tip = await getDailyTip(trimester);
    res.json({ success: true, data: { tip } });
  } catch (error) {
    next(error);
  }
}



// GET /api/ai/recommendations
async function recommendations(req, res, next) {
  try {
    const { getRecommendations } = require('../services/aiService');
    const Weight  = require('../models/Weight');
    const Journal = require('../models/Journal');

    const [latestWeight, latestJournal] = await Promise.all([
      Weight.findOne({ userId: req.user._id, deletedAt: null }).sort({ recordedAt: -1 }),
      Journal.findOne({ userId: req.user._id, deletedAt: null }).sort({ createdAt: -1 }),
    ]);

    const advice = await getRecommendations({
      trimester:   req.user.trimester || 1,
      lastEmotion: latestJournal?.emotion || null,
      lastWeight:  latestWeight ? `${latestWeight.value} ${req.user.weightUnit || 'kg'}` : null,
    });

    res.json({ success: true, data: { advice } });
  } catch (error) {
    next(error);
  }
}

module.exports = { chat, nutrition, dailyTip, recommendations };
