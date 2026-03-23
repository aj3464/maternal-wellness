const Journal = require('../models/Journal');
const { analyzeEmotion, detectCrisis } = require('../services/aiService');

// GET /api/journal — paginated list
async function getJournals(req, res, next) {
  try {
    const page  = Math.max(1, parseInt(req.query.page)  || 1);
    const limit = Math.min(50, parseInt(req.query.limit) || 10);
    const skip  = (page - 1) * limit;

    const [entries, total] = await Promise.all([
      Journal.find({ userId: req.user._id, deletedAt: null })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .select('-content'), // list view omits full content for performance
      Journal.countDocuments({ userId: req.user._id, deletedAt: null }),
    ]);

    res.json({
      success: true,
      data: {
        entries,
        pagination: { page, limit, total, pages: Math.ceil(total / limit) },
      },
    });
  } catch (error) {
    next(error);
  }
}

// GET /api/journal/latest — for dashboard
async function getLatestJournal(req, res, next) {
  try {
    const entry = await Journal.findOne({ userId: req.user._id, deletedAt: null })
      .sort({ createdAt: -1 })
      .select('emotion createdAt');

    res.json({ success: true, data: { entry } });
  } catch (error) {
    next(error);
  }
}

// GET /api/journal/mood-chart — last 30 entries for mood trend
async function getMoodChart(req, res, next) {
  try {
    const entries = await Journal.find({ userId: req.user._id, deletedAt: null })
      .sort({ createdAt: -1 })
      .limit(30)
      .select('emotion createdAt');

    res.json({ success: true, data: { entries: entries.reverse() } });
  } catch (error) {
    next(error);
  }
}

// GET /api/journal/:id — single entry with full content
async function getJournal(req, res, next) {
  try {
    const entry = await Journal.findOne({
      _id:    req.params.id,
      userId: req.user._id,
      deletedAt: null,
    });

    if (!entry) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Journal entry not found' },
      });
    }

    res.json({ success: true, data: { entry } });
  } catch (error) {
    next(error);
  }
}

// POST /api/journal — create entry + run AI analysis
async function createJournal(req, res, next) {
  try {
    const { content } = req.body;

    if (!content || content.trim().length < 3) {
      return res.status(400).json({
        success: false,
        error: { code: 'MISSING_FIELDS', message: 'Journal content is required' },
      });
    }

    // 1. Crisis detection — always runs first
    const { distressDetected, distressScore } = detectCrisis(content);

    // 2. AI emotion analysis
    const { emotion, aiResponse } = await analyzeEmotion({
      content,
      trimester: req.user.trimester || 1,
    });

    // 3. Save to DB
    const entry = await Journal.create({
      userId:          req.user._id,
      content:         content.trim(),
      emotion,
      aiResponse,
      distressDetected,
      distressScore,
    });

    res.status(201).json({
      success: true,
      data: { entry, distressDetected },
    });
  } catch (error) {
    next(error);
  }
}

// DELETE /api/journal/:id — soft delete
async function deleteJournal(req, res, next) {
  try {
    const entry = await Journal.findOne({
      _id:    req.params.id,
      userId: req.user._id,
      deletedAt: null,
    });

    if (!entry) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Journal entry not found' },
      });
    }

    entry.deletedAt = new Date();
    await entry.save();

    res.json({ success: true, data: { message: 'Entry deleted' } });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getJournals,
  getLatestJournal,
  getMoodChart,
  getJournal,
  createJournal,
  deleteJournal,
};
