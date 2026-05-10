const { pool } = require('../config/db');
const { asyncHandler } = require('../middleware/errorHandler');

// GET /api/habits?month=&year=
const getHabits = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const [habits] = await pool.query(
    'SELECT id, name, sort_order, created_at FROM habits WHERE user_id = ? AND is_active = 1 ORDER BY sort_order, id',
    [userId]
  );
  res.json({ success: true, habits });
});

// POST /api/habits
const createHabit = asyncHandler(async (req, res) => {
  const { name } = req.body;
  if (!name || !name.trim()) {
    return res.status(400).json({ success: false, message: 'Habit name is required' });
  }
  const userId = req.user.id;

  // Auto sort_order
  const [[{ maxOrder }]] = await pool.query(
    'SELECT COALESCE(MAX(sort_order),0) AS maxOrder FROM habits WHERE user_id = ?',
    [userId]
  );

  const [result] = await pool.query(
    'INSERT INTO habits (user_id, name, sort_order) VALUES (?, ?, ?)',
    [userId, name.trim(), maxOrder + 1]
  );
  res.status(201).json({
    success: true,
    habit: { id: result.insertId, name: name.trim(), sort_order: maxOrder + 1 },
  });
});

// PUT /api/habits/:id
const updateHabit = asyncHandler(async (req, res) => {
  const { name, sort_order } = req.body;
  const { id } = req.params;

  const [rows] = await pool.query('SELECT id FROM habits WHERE id = ? AND user_id = ?', [id, req.user.id]);
  if (!rows.length) return res.status(404).json({ success: false, message: 'Habit not found' });

  const updates = [];
  const values = [];
  if (name !== undefined) { updates.push('name = ?'); values.push(name.trim()); }
  if (sort_order !== undefined) { updates.push('sort_order = ?'); values.push(sort_order); }
  if (!updates.length) return res.status(400).json({ success: false, message: 'Nothing to update' });

  values.push(id);
  await pool.query(`UPDATE habits SET ${updates.join(', ')} WHERE id = ?`, values);
  res.json({ success: true, message: 'Habit updated' });
});

// DELETE /api/habits/:id
const deleteHabit = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const [rows] = await pool.query('SELECT id FROM habits WHERE id = ? AND user_id = ?', [id, req.user.id]);
  if (!rows.length) return res.status(404).json({ success: false, message: 'Habit not found' });

  // Soft delete
  await pool.query('UPDATE habits SET is_active = 0 WHERE id = ?', [id]);
  res.json({ success: true, message: 'Habit deleted' });
});

// ── Entries ──────────────────────────────────────────────────────────────────

// GET /api/habits/entries?month=0&year=2026
const getEntries = asyncHandler(async (req, res) => {
  const { month, year } = req.query;
  if (month === undefined || !year) {
    return res.status(400).json({ success: false, message: 'month and year are required' });
  }

  // Build date range for the month
  const m = String(parseInt(month) + 1).padStart(2, '0');
  const startDate = `${year}-${m}-01`;
  const endDate   = new Date(year, parseInt(month) + 1, 0).toISOString().split('T')[0];

  const [entries] = await pool.query(
    `SELECT he.id, he.habit_id, he.entry_date, he.completed
     FROM habit_entries he
     JOIN habits h ON he.habit_id = h.id
     WHERE he.user_id = ? AND he.entry_date BETWEEN ? AND ? AND h.is_active = 1`,
    [req.user.id, startDate, endDate]
  );
  res.json({ success: true, entries });
});

// POST /api/habits/entries/toggle
const toggleEntry = asyncHandler(async (req, res) => {
  const { habit_id, entry_date } = req.body;
  if (!habit_id || !entry_date) {
    return res.status(400).json({ success: false, message: 'habit_id and entry_date are required' });
  }

  // Verify habit belongs to user
  const [habits] = await pool.query(
    'SELECT id FROM habits WHERE id = ? AND user_id = ? AND is_active = 1',
    [habit_id, req.user.id]
  );
  if (!habits.length) return res.status(404).json({ success: false, message: 'Habit not found' });

  // Upsert: toggle completed
  await pool.query(
    `INSERT INTO habit_entries (habit_id, user_id, entry_date, completed)
     VALUES (?, ?, ?, 1)
     ON DUPLICATE KEY UPDATE completed = 1 - completed`,
    [habit_id, req.user.id, entry_date]
  );

  const [[entry]] = await pool.query(
    'SELECT completed FROM habit_entries WHERE habit_id = ? AND entry_date = ?',
    [habit_id, entry_date]
  );
  res.json({ success: true, completed: !!entry.completed });
});

module.exports = { getHabits, createHabit, updateHabit, deleteHabit, getEntries, toggleEntry };
