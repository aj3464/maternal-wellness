const Weight = require('../models/Weight');

// GET /api/weight — paginated list for current user
async function getWeights(req, res, next) {
  try {
    const page  = Math.max(1, parseInt(req.query.page)  || 1);
    const limit = Math.min(50, parseInt(req.query.limit) || 20);
    const skip  = (page - 1) * limit;

    const [entries, total] = await Promise.all([
      Weight.find({ userId: req.user._id, deletedAt: null })
        .sort({ recordedAt: -1 })
        .skip(skip)
        .limit(limit),
      Weight.countDocuments({ userId: req.user._id, deletedAt: null }),
    ]);

    res.json({
      success: true,
      data: {
        entries,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit),
        },
      },
    });
  } catch (error) {
    next(error);
  }
}

// GET /api/weight/chart — last 30 entries for chart (no pagination)
async function getWeightChart(req, res, next) {
  try {
    const entries = await Weight.find({ userId: req.user._id, deletedAt: null })
      .sort({ recordedAt: 1 })
      .limit(30);

    res.json({ success: true, data: { entries } });
  } catch (error) {
    next(error);
  }
}

// POST /api/weight — log a new entry
async function createWeight(req, res, next) {
  try {
    const { value, unit, note, recordedAt } = req.body;

    if (!value || !unit) {
      return res.status(400).json({
        success: false,
        error: { code: 'MISSING_FIELDS', message: 'Weight value and unit are required' },
      });
    }

    const entry = await Weight.create({
      userId: req.user._id,
      value: Number(value),
      unit,
      note,
      recordedAt: recordedAt ? new Date(recordedAt) : new Date(),
    });

    res.status(201).json({ success: true, data: { entry } });
  } catch (error) {
    next(error);
  }
}

// DELETE /api/weight/:id — soft delete
async function deleteWeight(req, res, next) {
  try {
    const entry = await Weight.findOne({
      _id: req.params.id,
      userId: req.user._id,
      deletedAt: null,
    });

    if (!entry) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Weight entry not found' },
      });
    }

    entry.deletedAt = new Date();
    await entry.save();

    res.json({ success: true, data: { message: 'Entry deleted' } });
  } catch (error) {
    next(error);
  }
}

// GET /api/weight/latest — single latest entry for dashboard
async function getLatestWeight(req, res, next) {
  try {
    const entry = await Weight.findOne({ userId: req.user._id, deletedAt: null })
      .sort({ recordedAt: -1 });

    res.json({ success: true, data: { entry } });
  } catch (error) {
    next(error);
  }
}

module.exports = { getWeights, getWeightChart, createWeight, deleteWeight, getLatestWeight };
