const router = require('express').Router();
// Auth disabled — no-op routes kept so server doesn't crash if called
router.get('/me', (req, res) => res.json({ success: true, user: { id: 1, name: 'User', role: 'user' } }));
module.exports = router;
