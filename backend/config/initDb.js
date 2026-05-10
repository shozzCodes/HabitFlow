const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const { pool } = require('./db');
require('dotenv').config();

/**
 * Splits a SQL file into individual statements, handling:
 * - Single-line comments (--)
 * - CREATE PROCEDURE bodies that contain semicolons inside BEGIN...END
 */
function splitStatements(sql) {
  const statements = [];
  let current = '';
  let inProcedure = false;

  for (const line of sql.split('\n')) {
    const trimmed = line.trim();

    // Skip blank lines and comment-only lines
    if (!trimmed || trimmed.startsWith('--')) continue;

    // Detect start of a stored procedure
    if (/^CREATE PROCEDURE/i.test(trimmed)) inProcedure = true;

    current += line + '\n';

    if (inProcedure) {
      // END; closes the procedure body
      if (/^END;?\s*$/i.test(trimmed)) {
        inProcedure = false;
        const stmt = current.trim().replace(/;$/, '');
        if (stmt) statements.push(stmt);
        current = '';
      }
    } else if (trimmed.endsWith(';')) {
      // Normal statement terminated by semicolon
      const stmt = current.trim().replace(/;$/, '');
      if (stmt) statements.push(stmt);
      current = '';
    }
  }

  // Catch any remaining content without trailing semicolon
  const leftover = current.trim();
  if (leftover) statements.push(leftover);

  return statements;
}

async function initDatabase() {
  const sql = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
  const statements = splitStatements(sql);

  const conn = await pool.getConnection();
  try {
    for (const stmt of statements) {
      await conn.query(stmt);
    }
    console.log('✅ Database schema initialized');

    // Seed default admin if not exists
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@habitflow.com';
    const adminPass  = process.env.ADMIN_PASSWORD || 'Admin@1234';
    const [rows] = await conn.query('SELECT id FROM users WHERE email = ?', [adminEmail]);
    if (!rows.length) {
      const hash = await bcrypt.hash(adminPass, 12);
      await conn.query(
        'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
        ['Admin', adminEmail, hash, 'admin']
      );
      console.log(`✅ Admin created → ${adminEmail} / ${adminPass}`);
    } else {
      console.log('ℹ️  Admin already exists, skipping seed');
    }
  } finally {
    conn.release();
  }
}

module.exports = { initDatabase };
