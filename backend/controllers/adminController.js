const bcrypt = require('bcryptjs');
const { pool } = require('../config/db');
const { asyncHandler } = require('../middleware/errorHandler');

// Helper: log admin action
async function logAction(adminId, action, targetType, targetId, details) {
  await pool.query(
    'INSERT INTO admin_logs (admin_id, action, target_type, target_id, details) VALUES (?, ?, ?, ?, ?)',
    [adminId, action, targetType, targetId, details ? JSON.stringify(details) : null]
  );
}

// GET /api/admin/users
const getUsers = asyncHandler(async (req, res) => {
  const { search = '', page = 1, limit = 20 } = req.query;
  const offset = (page - 1) * limit;
  const like = `%${search}%`;

  const [users] = await pool.query(
    `SELECT id, name, email, role, is_active, created_at,
       (SELECT COUNT(*) FROM habits WHERE user_id = users.id AND is_active = 1) AS habit_count
     FROM users
     WHERE (name LIKE ? OR email LIKE ?) AND role != 'admin'
     ORDER BY created_at DESC
     LIMIT ? OFFSET ?`,
    [like, like, parseInt(limit), parseInt(offset)]
  );

  const [[{ total }]] = await pool.query(
    "SELECT COUNT(*) AS total FROM users WHERE (name LIKE ? OR email LIKE ?) AND role != 'admin'",
    [like, like]
  );

  res.json({ success: true, users, total, page: parseInt(page), limit: parseInt(limit) });
});

// PUT /api/admin/users/:id/toggle
const toggleUser = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const [rows] = await pool.query("SELECT id, is_active FROM users WHERE id = ? AND role != 'admin'", [id]);
  if (!rows.length) return res.status(404).json({ success: false, message: 'User not found' });

  const newStatus = rows[0].is_active ? 0 : 1;
  await pool.query('UPDATE users SET is_active = ? WHERE id = ?', [newStatus, id]);
  await logAction(req.user.id, newStatus ? 'activate_user' : 'deactivate_user', 'user', id);

  res.json({ success: true, message: newStatus ? 'User activated' : 'User deactivated', is_active: newStatus });
});

// DELETE /api/admin/users/:id
const deleteUser = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const [rows] = await pool.query("SELECT id, name FROM users WHERE id = ? AND role != 'admin'", [id]);
  if (!rows.length) return res.status(404).json({ success: false, message: 'User not found' });

  await pool.query('DELETE FROM users WHERE id = ?', [id]);
  await logAction(req.user.id, 'delete_user', 'user', id, { name: rows[0].name });
  res.json({ success: true, message: 'User deleted' });
});

// GET /api/admin/stats
const getPlatformStats = asyncHandler(async (req, res) => {
  const [[{ totalUsers }]] = await pool.query("SELECT COUNT(*) AS totalUsers FROM users WHERE role='user'");
  const [[{ activeUsers }]] = await pool.query("SELECT COUNT(*) AS activeUsers FROM users WHERE role='user' AND is_active=1");
  const [[{ totalHabits }]] = await pool.query('SELECT COUNT(*) AS totalHabits FROM habits WHERE is_active=1');
  const [[{ totalEntries }]] = await pool.query('SELECT COUNT(*) AS totalEntries FROM habit_entries WHERE completed=1');

  // Most completed habits across all users
  const [topHabits] = await pool.query(
    `SELECT h.name, COUNT(he.id) AS completions
     FROM habits h JOIN habit_entries he ON h.id = he.habit_id
     WHERE he.completed = 1
     GROUP BY h.id ORDER BY completions DESC LIMIT 5`
  );

  // New users last 7 days
  const [[{ newUsers }]] = await pool.query(
    "SELECT COUNT(*) AS newUsers FROM users WHERE role='user' AND created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)"
  );

  res.json({
    success: true,
    stats: { totalUsers, activeUsers, totalHabits, totalEntries, newUsers, topHabits },
  });
});

// GET /api/admin/logs
const getLogs = asyncHandler(async (req, res) => {
  const { page = 1, limit = 30 } = req.query;
  const offset = (page - 1) * limit;
  const [logs] = await pool.query(
    `SELECT al.*, u.name AS admin_name FROM admin_logs al
     JOIN users u ON al.admin_id = u.id
     ORDER BY al.created_at DESC LIMIT ? OFFSET ?`,
    [parseInt(limit), parseInt(offset)]
  );
  res.json({ success: true, logs });
});

module.exports = { getUsers, toggleUser, deleteUser, getPlatformStats, getLogs };
