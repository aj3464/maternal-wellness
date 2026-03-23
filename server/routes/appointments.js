const express = require('express');
const router  = express.Router();
const { protect } = require('../middleware/auth');
const {
  getAppointments,
  getNextAppointment,
  getAppointment,
  createAppointment,
  updateAppointment,
  deleteAppointment,
} = require('../controllers/appointmentController');

router.use(protect);

router.get('/',       getAppointments);
router.get('/next',   getNextAppointment);
router.get('/:id',    getAppointment);
router.post('/',      createAppointment);
router.put('/:id',    updateAppointment);
router.delete('/:id', deleteAppointment);

module.exports = router;
