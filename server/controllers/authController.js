const jwt = require('jsonwebtoken');
const User = require('../models/User');

// ── helpers ──────────────────────────────────────────────────────────────────

function signToken(userId) {
  return jwt.sign({ userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '1d',
  });
}

function sendToken(res, user, statusCode = 200) {
  const token = signToken(user._id);
  res.status(statusCode).json({
    success: true,
    token,
    user,
  });
}

// ── controllers ──────────────────────────────────────────────────────────────

// POST /api/auth/register
async function register(req, res, next) {
  try {
    const { name, email, password, age, height, trimester, weightUnit, dietaryRestrictions } =
      req.body;

    // Basic required field check
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        error: { code: 'MISSING_FIELDS', message: 'Name, email and password are required' },
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        error: { code: 'WEAK_PASSWORD', message: 'Password must be at least 8 characters' },
      });
    }

    // Check if email already exists
    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(409).json({
        success: false,
        error: { code: 'EMAIL_IN_USE', message: 'An account with this email already exists' },
      });
    }

    // Create user (passwordHash field triggers bcrypt pre-save hook)
    const user = await User.create({
      name,
      email,
      passwordHash: password,
      age,
      height,
      trimester: trimester || 1,
      weightUnit: weightUnit || 'kg',
      dietaryRestrictions: dietaryRestrictions || ['none'],
    });

    sendToken(res, user, 201);
  } catch (error) {
    next(error);
  }
}

// POST /api/auth/login
async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        error: { code: 'MISSING_FIELDS', message: 'Email and password are required' },
      });
    }

    // Find user and include passwordHash (normally excluded)
    const user = await User.findOne({ email: email.toLowerCase() }).select('+passwordHash');
    if (!user || user.deletedAt) {
      return res.status(401).json({
        success: false,
        error: { code: 'INVALID_CREDENTIALS', message: 'Invalid email or password' },
      });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        error: { code: 'INVALID_CREDENTIALS', message: 'Invalid email or password' },
      });
    }

    // Return user without passwordHash
    const safeUser = user.toJSON();
    sendToken(res, safeUser);
  } catch (error) {
    next(error);
  }
}

// GET /api/auth/me
async function getMe(req, res, next) {
  try {
    res.json({
      success: true,
      data: {
        user: req.user,
      },
    });
  } catch (error) {
    next(error);
  }
}

// GET/PUT /api/user/profile
async function getProfile(req, res, next) {
  try {
    res.json({
      success: true,
      data: {
        user: req.user,
      },
    });
  } catch (error) {
    next(error);
  }
}

async function updateProfile(req, res, next) {
  try {
    const allowedFields = ['name', 'age', 'height', 'trimester', 'weightUnit', 'dietaryRestrictions'];
    const updates = {};
    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) updates[field] = req.body[field];
    });

    const user = await User.findByIdAndUpdate(req.user._id, updates, {
      new: true,
      runValidators: true,
    });

    res.json({
      success: true,
      data: {
        user,
      },
    });
  } catch (error) {
    next(error);
  }
}

module.exports = { register, login, getMe, getProfile, updateProfile };
