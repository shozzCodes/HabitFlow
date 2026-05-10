const router = require('express').Router();
const { getHabits, createHabit, updateHabit, deleteHabit, getEntries, toggleEntry } = require('../controllers/habitController');

router.get('/',                  getHabits);
router.post('/',                 createHabit);
router.put('/:id',               updateHabit);
router.delete('/:id',            deleteHabit);
router.get('/entries',           getEntries);
router.post('/entries/toggle',   toggleEntry);

module.exports = router;
