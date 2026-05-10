const { pool } = require('../config/db');
const { asyncHandler } = require('../middleware/errorHandler');

// GET /api/notes?month=0&year=2026
const getNote = asyncHandler(async (req, res) => {
  const { month, year } = req.query;
  if (month === undefined || !year) {
    return res.status(400).json({ success: false, message: 'month and year are required' });
  }
  const [rows] = await pool.query(
    'SELECT id, content, updated_at FROM notes WHERE user_id = ? AND year = ? AND month = ?',
    [req.user.id, year, month]
  );
  res.json({ success: true, note: rows[0] || null });
});

// PUT /api/notes
const upsertNote = asyncHandler(async (req, res) => {
  const { month, year, content } = req.body;
  if (month === undefined || !year) {
    return res.status(400).json({ success: false, message: 'month and year are required' });
  }
  await pool.query(
    `INSERT INTO notes (user_id, year, month, content)
     VALUES (?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE content = ?`,
    [req.user.id, year, month, content || '', content || '']
  );
  res.json({ success: true, message: 'Note saved' });
});

module.exports = { getNote, upsertNote };
