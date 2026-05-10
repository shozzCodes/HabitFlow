const { pool } = require('../config/db');
const { asyncHandler } = require('../middleware/errorHandler');

// GET /api/sleep?month=0&year=2026
const getSleep = asyncHandler(async (req, res) => {
  const { month, year } = req.query;
  if (month === undefined || !year) {
    return res.status(400).json({ success: false, message: 'month and year are required' });
  }

  const m = String(parseInt(month) + 1).padStart(2, '0');
  const startDate = `${year}-${m}-01`;
  const endDate   = new Date(year, parseInt(month) + 1, 0).toISOString().split('T')[0];

  const [rows] = await pool.query(
    'SELECT id, sleep_date, hours FROM sleep_tracker WHERE user_id = ? AND sleep_date BETWEEN ? AND ?',
    [req.user.id, startDate, endDate]
  );
  res.json({ success: true, sleep: rows });
});

// POST /api/sleep  { sleep_date, hours }   hours=null clears it
const upsertSleep = asyncHandler(async (req, res) => {
  const { sleep_date, hours } = req.body;
  if (!sleep_date) return res.status(400).json({ success: false, message: 'sleep_date is required' });

  if (hours === null || hours === undefined) {
    // Delete record
    await pool.query('DELETE FROM sleep_tracker WHERE user_id = ? AND sleep_date = ?', [req.user.id, sleep_date]);
    return res.json({ success: true, message: 'Sleep entry cleared' });
  }

  if (hours < 1 || hours > 24) {
    return res.status(400).json({ success: false, message: 'Hours must be between 1 and 24' });
  }

  await pool.query(
    `INSERT INTO sleep_tracker (user_id, sleep_date, hours)
     VALUES (?, ?, ?)
     ON DUPLICATE KEY UPDATE hours = ?`,
    [req.user.id, sleep_date, hours, hours]
  );
  res.json({ success: true, message: 'Sleep entry saved', hours });
});

module.exports = { getSleep, upsertSleep };
