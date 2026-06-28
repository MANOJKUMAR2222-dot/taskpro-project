# TaskPro — Project Management Portal

A full-stack task management web application built with **React**, **Node.js/Express**, and **SQLite**.

---

## 📁 Folder Structure

```
project-root/
├── frontend/
│   ├── public/
│   │   └── index.html
│   └── src/
│       ├── components/
│       │   ├── Navbar.js
│       │   ├── TaskCard.js
│       │   └── StatsCards.js
│       ├── pages/
│       │   ├── Dashboard.js
│       │   ├── AddTask.js
│       │   ├── Login.js
│       │   └── Register.js
│       ├── services/
│       │   └── api.js
│       ├── context/
│       │   ├── AuthContext.js
│       │   └── ThemeContext.js
│       ├── App.js
│       └── App.css
├── backend/
│   ├── config/
│   │   └── database.js
│   ├── controllers/
│   │   ├── authController.js
│   │   └── taskController.js
│   ├── middleware/
│   │   └── auth.js
│   ├── models/       (schema is in config/database.js)
│   ├── routes/
│   │   ├── auth.js
│   │   └── tasks.js
│   ├── tests/
│   │   └── api.test.js
│   └── server.js
└── README.md
```

---

## ⚙️ Setup Steps

### Prerequisites
- Node.js v16+ installed
- npm v8+

### 1. Clone the repository
```bash
git clone <your-repo-url>
cd project-root
```

### 2. Setup Backend
```bash
cd backend
npm install
npm run dev       # Development (with nodemon)
# OR
npm start         # Production
```
Backend runs on **http://localhost:5000**

### 3. Setup Frontend (new terminal)
```bash
cd frontend
npm install
npm start
```
Frontend runs on **http://localhost:3000**

> **No database setup needed!** SQLite creates `backend/database.sqlite` automatically on first run.

---

## 🔑 API Documentation

### Base URL: `http://localhost:5000/api`

### Auth Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/auth/register` | Register new user | No |
| POST | `/auth/login` | Login user | No |
| GET | `/auth/profile` | Get logged-in user | Yes |

**Register / Login Request Body:**
```json
{ "name": "John Doe", "email": "john@example.com", "password": "secret123" }
```
**Response:**
```json
{ "success": true, "token": "eyJ...", "user": { "id": 1, "name": "John Doe", "email": "john@example.com" } }
```

---

### Task Endpoints (all require `Authorization: Bearer <token>`)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/tasks` | Get all tasks (with filters) |
| POST | `/tasks` | Create new task |
| PUT | `/tasks/:id` | Update task |
| DELETE | `/tasks/:id` | Delete task |
| GET | `/tasks/stats/summary` | Get task statistics |

**GET /tasks Query Params:**
- `status` — Filter: `Pending`, `In Progress`, `Completed`
- `search` — Search in title and description
- `page` — Page number (default: 1)
- `limit` — Items per page (default: 10)
- `sort` — `asc` or `desc` by created date (default: `desc`)

**POST /tasks Request Body:**
```json
{
  "title": "Build Login Page",
  "description": "Create a responsive login page with validation",
  "status": "Pending"
}
```

**PUT /tasks/:id Request Body:**
```json
{ "status": "Completed" }
```

---

## 🚀 Features

### Core Features
- ✅ View all tasks (cards with status, title, description, date)
- ✅ Create tasks with validation
- ✅ Edit existing tasks
- ✅ Mark tasks as Completed
- ✅ Delete tasks
- ✅ Filter by status (All / Pending / In Progress / Completed)
- ✅ Responsive mobile-friendly design
- ✅ Loading indicators & empty states

### Advanced Features
- ✅ JWT Authentication (Register / Login / Logout)
- ✅ Search tasks by title or description
- ✅ Pagination (9 per page)
- ✅ Sort by Created Date (newest/oldest)
- ✅ Dashboard Statistics (Total / Pending / In Progress / Completed)
- ✅ Dark Mode Toggle (persisted)
- ✅ Unit Tests (backend API tests with Jest + Supertest)

---

## 🧪 Running Tests

```bash
cd backend
npm test
```

---

## 🗄️ Database Schema

**users**
| Field | Type |
|-------|------|
| id | INTEGER PK |
| name | TEXT |
| email | TEXT UNIQUE |
| password | TEXT (hashed) |
| created_at | DATETIME |

**tasks**
| Field | Type |
|-------|------|
| id | INTEGER PK |
| title | TEXT |
| description | TEXT |
| status | TEXT |
| user_id | INTEGER FK |
| created_at | DATETIME |

---

## 📝 Assumptions

1. **SQLite** is used instead of MySQL for zero-configuration setup — data is stored in `backend/database.sqlite`.
2. Each user only sees their own tasks (user isolation via JWT).
3. Tokens expire after 7 days.
4. Description minimum length of 20 characters is enforced on both frontend and backend.
5. The `Completed` status is only available in the edit form (not when creating).

---

## 🔧 Environment Variables (Optional)

Create `backend/.env` to override defaults:
```
PORT=5000
JWT_SECRET=your_custom_secret_here
```

---

## 📦 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, React Router v6, Axios |
| Styling | Custom CSS (no framework needed) |
| Backend | Node.js, Express |
| Database | SQLite (better-sqlite3) |
| Auth | JWT, bcryptjs |
| Testing | Jest, Supertest |

---

## 🌿 Git Commit History (Example)

```
Initial project setup
Added SQLite database config and schema
Implemented auth APIs (register/login/JWT)
Implemented task CRUD APIs with search/pagination
Added React app with Auth context
Built Dashboard with stats, filters, search
Integrated frontend with backend APIs
Added dark mode and responsive design
Added unit tests for API endpoints
Updated README with setup and API docs
```
