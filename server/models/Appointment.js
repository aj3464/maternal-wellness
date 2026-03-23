const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    doctorName: {
      type: String,
      required: [true, 'Doctor name is required'],
      trim: true,
      maxlength: [100, 'Doctor name cannot exceed 100 characters'],
    },
    clinic: {
      type: String,
      trim: true,
      maxlength: [150, 'Clinic name cannot exceed 150 characters'],
    },
    type: {
      type: String,
      enum: ['checkup', 'ultrasound', 'blood-test', 'consultation', 'other'],
      default: 'checkup',
    },
    dateTime: {
      type: Date,
      required: [true, 'Appointment date and time is required'],
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [500, 'Notes cannot exceed 500 characters'],
    },
    reminderSent: {
      type: Boolean,
      default: false,
    },
    deletedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

// Compound index for fast user-specific date-ordered queries
appointmentSchema.index({ userId: 1, dateTime: 1 });

const Appointment = mongoose.model('Appointment', appointmentSchema);
module.exports = Appointment;
