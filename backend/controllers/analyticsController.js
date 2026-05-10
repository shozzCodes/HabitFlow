const { pool } = require('../config/db');
const { asyncHandler } = require('../middleware/errorHandler');

// GET /api/analytics?month=0&year=2026
const getAnalytics = asyncHandler(async (req, res) => {
  const { month, year } = req.query;
  const userId = req.user.id;

  if (month === undefined || !year) {
    return res.status(400).json({ success: false, message: 'month and year required' });
  }

  const m = String(parseInt(month) + 1).padStart(2, '0');
  const startDate = `${year}-${m}-01`;
  const endDate   = new Date(year, parseInt(month) + 1, 0).toISOString().split('T')[0];
  const today     = new Date().toISOString().split('T')[0];
  const effectiveEnd = endDate < today ? endDate : today;

  // All active habits
  const [habits] = await pool.query(
    'SELECT id, name FROM habits WHERE user_id = ? AND is_active = 1 ORDER BY sort_order',
    [userId]
  );

  // All completed entries in range
  const [entries] = await pool.query(
    `SELECT habit_id, entry_date FROM habit_entries
     WHERE user_id = ? AND completed = 1 AND entry_date BETWEEN ? AND ?`,
    [userId, startDate, effectiveEnd]
  );

  // Days elapsed
  const daysElapsed = Math.max(1,
    Math.floor((new Date(effectiveEnd) - new Date(startDate)) / 86400000) + 1
  );

  // Per-habit stats
  const habitStats = habits.map(h => {
    const habitEntries = entries.filter(e => e.habit_id === h.id);
    const completedDays = new Set(habitEntries.map(e => e.entry_date));
    const completed = completedDays.size;
    const percentage = Math.round((completed / daysElapsed) * 100);

    // Current streak (from today backward)
    let streak = 0;
    let d = new Date(effectiveEnd);
    while (d >= new Date(startDate)) {
      const ds = d.toISOString().split('T')[0];
      if (completedDays.has(ds)) streak++;
      else break;
      d.setDate(d.getDate() - 1);
    }

    // Longest streak in month
    let longest = 0, cur = 0;
    let day = new Date(startDate);
    while (day <= new Date(effectiveEnd)) {
      const ds = day.toISOString().split('T')[0];
      if (completedDays.has(ds)) { cur++; longest = Math.max(longest, cur); }
      else cur = 0;
      day.setDate(day.getDate() + 1);
    }

    return { id: h.id, name: h.name, completed, daysElapsed, percentage, currentStreak: streak, longestStreak: longest };
  });

  // Overall completion
  const totalPossible = habits.length * daysElapsed;
  const totalCompleted = entries.length;
  const overallPct = totalPossible > 0 ? Math.round((totalCompleted / totalPossible) * 100) : 0;

  // Sleep avg
  const [sleepRows] = await pool.query(
    'SELECT AVG(hours) AS avg FROM sleep_tracker WHERE user_id = ? AND sleep_date BETWEEN ? AND ?',
    [userId, startDate, effectiveEnd]
  );
  const avgSleep = sleepRows[0].avg ? parseFloat(sleepRows[0].avg).toFixed(1) : null;

  res.json({
    success: true,
    analytics: {
      month: parseInt(month),
      year: parseInt(year),
      daysElapsed,
      overallCompletion: overallPct,
      totalHabits: habits.length,
      avgSleep,
      bestStreak: habitStats.length ? Math.max(...habitStats.map(h => h.currentStreak)) : 0,
      habits: habitStats,
    },
  });
});

module.exports = { getAnalytics };
