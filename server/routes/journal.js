const express = require('express');
const router  = express.Router();
const { protect } = require('../middleware/auth');
const {
  getJournals,
  getLatestJournal,
  getMoodChart,
  getJournal,
  createJournal,
  deleteJournal,
} = require('../controllers/journalController');

router.use(protect);

router.get('/',        getJournals);
router.get('/latest',  getLatestJournal);
router.get('/mood-chart', getMoodChart);
router.get('/:id',     getJournal);
router.post('/',       createJournal);
router.delete('/:id',  deleteJournal);

module.exports = router;
