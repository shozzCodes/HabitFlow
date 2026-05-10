const router = require('express').Router();
const { getUsers, toggleUser, deleteUser, getPlatformStats, getLogs } = require('../controllers/adminController');
const { protect, adminOnly } = require('../middleware/auth');

router.use(protect, adminOnly);

router.get('/users',            getUsers);
router.put('/users/:id/toggle', toggleUser);
router.delete('/users/:id',     deleteUser);
router.get('/stats',            getPlatformStats);
router.get('/logs',             getLogs);

module.exports = router;
