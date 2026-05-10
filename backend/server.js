require('dotenv').config();
const express = require('express');
const cors    = require('cors');
const { testConnection } = require('./config/db');
const { initDatabase }   = require('./config/initDb');
const { errorHandler }   = require('./middleware/errorHandler');
const { injectUser }     = require('./middleware/noAuth');

const app = express();

// ── Middleware ─────────────────────────────────────────────────────────────────
app.use(cors({ origin: '*' }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Inject fixed user into every request (no login required)
app.use(injectUser);

// ── Routes ─────────────────────────────────────────────────────────────────────
app.use('/api/auth',   require('./routes/auth'));
app.use('/api/habits', require('./routes/habits'));
app.use('/api',        require('./routes/tracker'));  // sleep, notes, analytics

// Health check
app.get('/api/health', (req, res) => res.json({ status: 'ok', time: new Date().toISOString() }));

// 404
app.use((req, res) => res.status(404).json({ success: false, message: 'Route not found' }));

// Central error handler
app.use(errorHandler);

// ── Start ──────────────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;

async function start() {
  await testConnection();
  await initDatabase();
  app.listen(PORT, () => {
    console.log(`🚀 HabitFlow running on http://localhost:${PORT}`);
  });
}

start();
