const mongoose = require('mongoose');

const journalSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    content: {
      type: String,
      required: [true, 'Journal content is required'],
      maxlength: [5000, 'Journal entry cannot exceed 5000 characters'],
    },
    emotion: {
      type: String,
      enum: ['happy', 'calm', 'anxious', 'sad', 'tired', 'hopeful', 'overwhelmed', 'grateful', 'neutral'],
      default: 'neutral',
    },
    aiResponse: {
      type: String,
      default: '',
    },
    distressDetected: {
      type: Boolean,
      default: false,
    },
    distressScore: {
      type: Number,
      default: 0,
      min: 0,
      max: 1,
    },
    deletedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

// Compound index for fast user-specific time queries
journalSchema.index({ userId: 1, createdAt: -1 });

const Journal = mongoose.model('Journal', journalSchema);
module.exports = Journal;
