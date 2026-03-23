const Appointment = require('../models/Appointment');

// GET /api/appointments — all appointments for user
async function getAppointments(req, res, next) {
  try {
    const { upcoming } = req.query;
    const filter = { userId: req.user._id, deletedAt: null };

    if (upcoming === 'true') {
      filter.dateTime = { $gte: new Date() };
    }

    const appointments = await Appointment.find(filter).sort({ dateTime: 1 });

    res.json({ success: true, data: { appointments } });
  } catch (error) {
    next(error);
  }
}

// GET /api/appointments/next — single next upcoming appointment for dashboard
async function getNextAppointment(req, res, next) {
  try {
    const appointment = await Appointment.findOne({
      userId:    req.user._id,
      deletedAt: null,
      dateTime:  { $gte: new Date() },
    }).sort({ dateTime: 1 });

    res.json({ success: true, data: { appointment } });
  } catch (error) {
    next(error);
  }
}

// GET /api/appointments/:id
async function getAppointment(req, res, next) {
  try {
    const appointment = await Appointment.findOne({
      _id:       req.params.id,
      userId:    req.user._id,
      deletedAt: null,
    });

    if (!appointment) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Appointment not found' },
      });
    }

    res.json({ success: true, data: { appointment } });
  } catch (error) {
    next(error);
  }
}

// POST /api/appointments
async function createAppointment(req, res, next) {
  try {
    const { doctorName, clinic, type, dateTime, notes } = req.body;

    if (!doctorName || !dateTime) {
      return res.status(400).json({
        success: false,
        error: { code: 'MISSING_FIELDS', message: 'Doctor name and date/time are required' },
      });
    }

    const appointment = await Appointment.create({
      userId: req.user._id,
      doctorName,
      clinic,
      type:     type || 'checkup',
      dateTime: new Date(dateTime),
      notes,
    });

    res.status(201).json({ success: true, data: { appointment } });
  } catch (error) {
    next(error);
  }
}

// PUT /api/appointments/:id
async function updateAppointment(req, res, next) {
  try {
    const appointment = await Appointment.findOne({
      _id:       req.params.id,
      userId:    req.user._id,
      deletedAt: null,
    });

    if (!appointment) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Appointment not found' },
      });
    }

    const allowed = ['doctorName', 'clinic', 'type', 'dateTime', 'notes'];
    allowed.forEach((field) => {
      if (req.body[field] !== undefined) {
        appointment[field] = field === 'dateTime'
          ? new Date(req.body[field])
          : req.body[field];
      }
    });

    await appointment.save();
    res.json({ success: true, data: { appointment } });
  } catch (error) {
    next(error);
  }
}

// DELETE /api/appointments/:id — soft delete
async function deleteAppointment(req, res, next) {
  try {
    const appointment = await Appointment.findOne({
      _id:       req.params.id,
      userId:    req.user._id,
      deletedAt: null,
    });

    if (!appointment) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Appointment not found' },
      });
    }

    appointment.deletedAt = new Date();
    await appointment.save();

    res.json({ success: true, data: { message: 'Appointment deleted' } });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getAppointments,
  getNextAppointment,
  getAppointment,
  createAppointment,
  updateAppointment,
  deleteAppointment,
};
