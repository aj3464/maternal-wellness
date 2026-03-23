const express = require('express');
const router  = express.Router();
const { protect } = require('../middleware/auth');
const {
  getWeights,
  getWeightChart,
  createWeight,
  deleteWeight,
  getLatestWeight,
} = require('../controllers/weightController');

router.use(protect); // all weight routes require auth

router.get('/',        getWeights);
router.get('/chart',   getWeightChart);
router.get('/latest',  getLatestWeight);
router.post('/',       createWeight);
router.delete('/:id',  deleteWeight);

module.exports = router;
