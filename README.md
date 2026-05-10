# 🌿 HabitFlow — Full Stack Habit Tracker

A modern, minimalist habit tracking web app inspired by printable monthly habit sheets.
Built with **React** + **Node.js/Express** + **MySQL** + **JWT Auth**.

---

## 📁 Project Structure

```
habitflow/
├── backend/                  ← Express API server
│   ├── config/
│   │   ├── db.js             ← MySQL connection pool
│   │   ├── initDb.js         ← Schema runner + admin seed
│   │   └── schema.sql        ← Database schema (6 tables)
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── habitController.js
│   │   ├── sleepController.js
│   │   ├── notesController.js
│   │   ├── analyticsController.js
│   │   └── adminController.js
│   ├── middleware/
│   │   ├── auth.js           ← JWT protect + adminOnly
│   │   └── errorHandler.js   ← Central error handler
│   ├── routes/
│   │   ├── auth.js
│   │   ├── habits.js
│   │   ├── tracker.js        ← sleep, notes, analytics
│   │   └── admin.js
│   ├── .env.example
│   ├── package.json
│   └── server.js             ← Entry point
│
├── frontend/                 ← React app (CRA)
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.js
│   │   │   └── HabitGrid.js  ← Main tracker grid
│   │   ├── context/
│   │   │   ├── AuthContext.js
│   │   │   └── ThemeContext.js
│   │   ├── pages/
│   │   │   ├── LoginPage.js
│   │   │   ├── RegisterPage.js
│   │   │   ├── TrackerPage.js
│   │   │   ├── AnalyticsPage.js
│   │   │   └── AdminPage.js
│   │   ├── utils/
│   │   │   └── api.js        ← Axios instance w/ interceptors
│   │   ├── App.js
│   │   ├── index.js
│   │   └── index.css         ← Global design system
│   ├── .env.example
│   └── package.json
│
├── package.json              ← Root convenience scripts
├── .gitignore
└── README.md
```

---

## ⚙️ Prerequisites

- **Node.js** v18+ → https://nodejs.org
- **MySQL** 8.0+  → https://dev.mysql.com/downloads/
- **npm** v9+

---

## 🚀 Quick Setup (Step by Step)

### Step 1 — Clone / Extract the project

```bash
cd habitflow
```

### Step 2 — Set up MySQL

Open MySQL and create the database:

```sql
CREATE DATABASE habitflow;
```

Or just let the app auto-create it — the schema runner does it for you.

### Step 3 — Configure Backend

```bash
cd backend
cp .env.example .env
```

Edit `.env`:

```env
PORT=5000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password   ← change this
DB_NAME=habitflow
JWT_SECRET=change_this_to_something_long_random
JWT_EXPIRES_IN=7d
ADMIN_EMAIL=admin@habitflow.com
ADMIN_PASSWORD=Admin@1234
```

### Step 4 — Install Backend Dependencies

```bash
cd backend
npm install
```

### Step 5 — Start Backend

```bash
npm run dev        # development (auto-restart on changes)
# or
npm start          # production
```

On first run you will see:
```
✅ MySQL connected successfully
✅ Database schema initialized
✅ Admin created → admin@habitflow.com / Admin@1234
🚀 HabitFlow API running on http://localhost:5000
```

### Step 6 — Configure Frontend

```bash
cd ../frontend
cp .env.example .env
```

`.env` contents (default is fine for local dev):
```env
REACT_APP_API_URL=http://localhost:5000/api
```

### Step 7 — Install Frontend Dependencies

```bash
npm install
```

### Step 8 — Start Frontend

```bash
npm start
```

App opens at **http://localhost:3000**

---

## 🔑 Default Admin Login

| Field    | Value                  |
|----------|------------------------|
| Email    | admin@habitflow.com    |
| Password | Admin@1234             |

> Change these in `backend/.env` before deploying.

---

## 🗄️ Database Tables

| Table          | Purpose                          |
|----------------|----------------------------------|
| `users`        | Accounts (user + admin roles)    |
| `habits`       | Habit definitions per user       |
| `habit_entries`| Daily check-ins per habit        |
| `sleep_tracker`| Daily sleep hours                |
| `notes`        | Monthly reflection notes         |
| `admin_logs`   | Admin action audit trail         |

---

## 🌐 API Endpoints

### Auth
| Method | Endpoint           | Auth | Description          |
|--------|--------------------|------|----------------------|
| POST   | /api/auth/register | —    | Register new user    |
| POST   | /api/auth/login    | —    | Login, returns JWT   |
| GET    | /api/auth/me       | ✅   | Get current user     |
| PUT    | /api/auth/me       | ✅   | Update name/password |

### Habits
| Method | Endpoint                    | Auth | Description          |
|--------|-----------------------------|------|----------------------|
| GET    | /api/habits                 | ✅   | List user's habits   |
| POST   | /api/habits                 | ✅   | Create habit         |
| PUT    | /api/habits/:id             | ✅   | Rename / reorder     |
| DELETE | /api/habits/:id             | ✅   | Soft delete          |
| GET    | /api/habits/entries         | ✅   | Get monthly entries  |
| POST   | /api/habits/entries/toggle  | ✅   | Toggle a day entry   |

### Tracker
| Method | Endpoint        | Auth | Description              |
|--------|-----------------|------|--------------------------|
| GET    | /api/sleep      | ✅   | Monthly sleep data       |
| POST   | /api/sleep      | ✅   | Save/clear sleep entry   |
| GET    | /api/notes      | ✅   | Get monthly note         |
| PUT    | /api/notes      | ✅   | Save monthly note        |
| GET    | /api/analytics  | ✅   | Full analytics object    |

### Admin (admin role only)
| Method | Endpoint                    | Auth  | Description          |
|--------|-----------------------------|-------|----------------------|
| GET    | /api/admin/users            | 🔒    | List all users       |
| PUT    | /api/admin/users/:id/toggle | 🔒    | Activate/deactivate  |
| DELETE | /api/admin/users/:id        | 🔒    | Delete user          |
| GET    | /api/admin/stats            | 🔒    | Platform stats       |
| GET    | /api/admin/logs             | 🔒    | Audit logs           |

---

## ✨ Features

- ✅ Monthly habit grid (1–31 days)
- ✅ Click to toggle daily completion
- ✅ Double-click habit name to rename inline
- ✅ Streak tracking 🔥
- ✅ Completion % per habit
- ✅ Sleep tracker (5–9 hrs per day)
- ✅ Monthly notes / reflection
- ✅ Analytics dashboard with charts (Recharts)
- ✅ Dark / Light mode
- ✅ JWT authentication (register / login)
- ✅ Admin panel: manage users, view stats, audit logs
- ✅ Optimistic UI updates
- ✅ Auto-save notes (debounced)
- ✅ Responsive design (mobile-friendly)
- ✅ Toast notifications

---

## 🛠️ Tech Stack

| Layer      | Tech                                      |
|------------|-------------------------------------------|
| Frontend   | React 18, React Router 6, Recharts, Axios |
| Styling    | Custom CSS (design tokens / CSS variables)|
| Backend    | Node.js, Express 4                        |
| Database   | MySQL 8 via mysql2/promise                |
| Auth       | JWT + bcryptjs                            |
| Dev tools  | nodemon, dotenv                           |

---

## 🚢 Production Tips

1. Set `NODE_ENV=production` in backend `.env`
2. Run `npm run build` in `frontend/` — serve the `build/` folder via nginx or Express static
3. Use a strong random `JWT_SECRET` (32+ characters)
4. Change the default admin password immediately
5. Use environment variables — never commit `.env`

---

Made with ♥ — HabitFlow
