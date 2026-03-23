const mongoose = require('mongoose');

const weightSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    value: {
      type: Number,
      required: [true, 'Weight value is required'],
      min: [20, 'Weight must be at least 20'],
      max: [300, 'Weight must be under 300'],
    },
    unit: {
      type: String,
      enum: ['kg', 'lb'],
      required: true,
    },
    note: {
      type: String,
      trim: true,
      maxlength: [200, 'Note cannot exceed 200 characters'],
    },
    recordedAt: {
      type: Date,
      default: Date.now,
    },
    deletedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

// Compound index for fast user-specific time-ordered queries
weightSchema.index({ userId: 1, recordedAt: -1 });

const Weight = mongoose.model('Weight', weightSchema);
module.exports = Weight;
