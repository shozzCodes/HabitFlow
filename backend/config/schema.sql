-- HabitFlow Database Schema
-- Run this file to set up the database: mysql -u root -p < schema.sql

CREATE DATABASE IF NOT EXISTS habitflow CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE habitflow;

-- ─────────────────────────────────────────────
-- USERS
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(100) NOT NULL,
  email       VARCHAR(150) NOT NULL UNIQUE,
  password    VARCHAR(255) NOT NULL,
  role        ENUM('user','admin') NOT NULL DEFAULT 'user',
  is_active   TINYINT(1) NOT NULL DEFAULT 1,
  created_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at  DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ─────────────────────────────────────────────
-- HABITS
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS habits (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  user_id     INT NOT NULL,
  name        VARCHAR(200) NOT NULL,
  sort_order  INT NOT NULL DEFAULT 0,
  is_active   TINYINT(1) NOT NULL DEFAULT 1,
  created_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at  DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ─────────────────────────────────────────────
-- HABIT ENTRIES  (one row per habit per day)
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS habit_entries (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  habit_id    INT NOT NULL,
  user_id     INT NOT NULL,
  entry_date  DATE NOT NULL,
  completed   TINYINT(1) NOT NULL DEFAULT 0,
  created_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at  DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_habit_date (habit_id, entry_date),
  FOREIGN KEY (habit_id) REFERENCES habits(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id)  REFERENCES users(id)  ON DELETE CASCADE
);

-- ─────────────────────────────────────────────
-- SLEEP TRACKER
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS sleep_tracker (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  user_id     INT NOT NULL,
  sleep_date  DATE NOT NULL,
  hours       DECIMAL(3,1) NOT NULL,
  created_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at  DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_user_sleep_date (user_id, sleep_date),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ─────────────────────────────────────────────
-- NOTES  (one note per user per month)
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS notes (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  user_id     INT NOT NULL,
  year        SMALLINT NOT NULL,
  month       TINYINT NOT NULL,     -- 0-based (0=Jan … 11=Dec)
  content     TEXT,
  created_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at  DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_user_month (user_id, year, month),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ─────────────────────────────────────────────
-- ADMIN LOGS
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS admin_logs (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  admin_id    INT NOT NULL,
  action      VARCHAR(100) NOT NULL,
  target_type VARCHAR(50),
  target_id   INT,
  details     TEXT,
  created_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (admin_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ─────────────────────────────────────────────
-- Indexes for performance (created via procedure to avoid duplicate errors)
-- ─────────────────────────────────────────────
DROP PROCEDURE IF EXISTS create_index_if_not_exists;

CREATE PROCEDURE create_index_if_not_exists(
  IN tbl VARCHAR(64), IN idx VARCHAR(64), IN cols VARCHAR(128)
)
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.statistics
    WHERE table_schema = DATABASE()
      AND table_name   = tbl
      AND index_name   = idx
  ) THEN
    SET @sql = CONCAT('CREATE INDEX ', idx, ' ON ', tbl, '(', cols, ')');
    PREPARE stmt FROM @sql;
    EXECUTE stmt;
    DEALLOCATE PREPARE stmt;
  END IF;
END;

CALL create_index_if_not_exists('habits',        'idx_habits_user',  'user_id');
CALL create_index_if_not_exists('habit_entries', 'idx_entries_user', 'user_id');
CALL create_index_if_not_exists('habit_entries', 'idx_entries_date', 'entry_date');
CALL create_index_if_not_exists('sleep_tracker', 'idx_sleep_user',   'user_id');
CALL create_index_if_not_exists('sleep_tracker', 'idx_sleep_date',   'sleep_date');

DROP PROCEDURE IF EXISTS create_index_if_not_exists;
