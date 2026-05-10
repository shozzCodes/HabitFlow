const router = require('express').Router();
const { getSleep, upsertSleep }  = require('../controllers/sleepController');
const { getNote, upsertNote }    = require('../controllers/notesController');
const { getAnalytics }           = require('../controllers/analyticsController');

router.get('/sleep',     getSleep);
router.post('/sleep',    upsertSleep);
router.get('/notes',     getNote);
router.put('/notes',     upsertNote);
router.get('/analytics', getAnalytics);

module.exports = router;
