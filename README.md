# 📚 EBook Store Prototype

A full-stack e-book store application built with **React (Vite)** on the frontend and **Node.js + Express + MySQL (Sequelize)** on the backend. Features a beautiful glassmorphism UI, Google Books API integration, JWT authentication, and a fully seeded MySQL database.

![Stack](https://img.shields.io/badge/Frontend-React%20%2B%20Vite-61DAFB?style=flat-square&logo=react)
![Stack](https://img.shields.io/badge/Backend-Node.js%20%2B%20Express-339933?style=flat-square&logo=node.js)
![Stack](https://img.shields.io/badge/Database-MySQL%20%28Sequelize%29-4479A1?style=flat-square&logo=mysql)
![Stack](https://img.shields.io/badge/Auth-JWT-000000?style=flat-square&logo=jsonwebtokens)

---

## 🗂 Project Structure

```
ebook-store-prototype/
├── client/                     # React + Vite frontend
│   └── src/
│       ├── components/         # Reusable UI components
│       ├── context/            # CartContext, AuthContext
│       ├── data/               # dummyData.js (fallback)
│       ├── hooks/              # useBooks, useAuth
│       └── pages/              # Browse, BookDetail, Cart, Dashboard
│
├── server/                     # Express backend
│   ├── config/
│   │   └── db.js               # Sequelize + MySQL connection
│   ├── controllers/
│   │   ├── authController.js   # Register / Login
│   │   ├── bookController.js   # CRUD + search + categories
│   │   └── userController.js   # Profile + purchased books
│   ├── middleware/
│   │   └── authMiddleware.js   # JWT protect + admin guards
│   ├── models/
│   │   ├── Book.js             # Sequelize Book model
│   │   ├── User.js             # Sequelize User model (bcrypt hook)
│   │   └── index.js            # Associations (User ↔ Book via UserPurchases)
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── bookRoutes.js
│   │   └── userRoutes.js
│   ├── scripts/
│   │   ├── seedBooks.js        # Seeds DB from Google Books API or static data
│   │   └── whitebox_test.js    # Full white-box test suite (28 tests)
│   └── services/
│       └── googleBooksService.js  # Google Books API integration
│
├── package.json                # Root scripts (dev, start, seed)
└── .env                        # ← lives inside server/ folder
```

---

## ⚙️ Prerequisites

| Tool | Version | Purpose |
|------|---------|---------|
| [Node.js](https://nodejs.org/) | v16+ | Runtime |
| [WAMP Server](https://www.wampserver.com/) or any MySQL | v5.7+ / v8+ | Database |
| [Git](https://git-scm.com/) | Any | Version control |

> **Note:** This project uses **MySQL** (not MongoDB). You need WAMP, XAMPP, or any MySQL server running locally.

---

## 🚀 Setup & Installation

### Step 1 — Clone the Repository

```bash
git clone https://github.com/MihirJayswal812007/Ebook-store.git
cd Ebook-store
```

### Step 2 — Install All Dependencies

```bash
# Install root (backend) dependencies
npm install

# Install frontend dependencies
npm install --prefix client
```

### Step 3 — Create the MySQL Database

1. Start **WAMP Server** (ensure Apache and MySQL services are green)
2. Open **phpMyAdmin** → `http://localhost/phpmyadmin`
3. Click **"New"** in the left panel
4. Enter database name: `ebook_store`
5. Set collation to `utf8mb4_general_ci`
6. Click **Create**

> Tables (`Books`, `Users`, `UserPurchases`) are created **automatically** by Sequelize when you first start the server.

### Step 4 — Configure Environment Variables

Create the file `server/.env` with the following content:

```env
# Server
PORT=5000
NODE_ENV=development

# MySQL Database (WAMP defaults)
DB_NAME=ebook_store
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_PORT=3306

# Auth
JWT_SECRET=super_secret_jwt_key_prototype_only

# Optional — enables live Google Books API data in seed
GOOGLE_BOOKS_API_KEY=your_google_books_api_key_here
```

> **DB_PASSWORD** is empty by default for WAMP's root user. If you set a password in phpMyAdmin, enter it here.

> **GOOGLE_BOOKS_API_KEY** is optional. Without it, the seed script uses a built-in curated dataset of 24 books.

### Step 5 — Seed the Database

Populate the `Books` table with data (runs once; safe to re-run — uses `findOrCreate` to avoid duplicates):

```bash
node server/scripts/seedBooks.js
```

Expected output:
```
✅ Connected to MySQL Database
🌐 Fetching from Google Books API...  (or ⚠️  Using static dataset)
  └─ Sci-Fi: 8 books fetched
  └─ Fantasy: 8 books fetched
  ...
🎉 Seed complete! 55 new books inserted, 0 updated
```

### Step 6 — Run the Application

```bash
npm run dev
```

This concurrently starts:
- **Backend** → `http://localhost:5000`
- **Frontend** → `http://localhost:5173`

Open your browser at `http://localhost:5173`.

---

## 🔌 API Reference

All API routes are prefixed with `/api`.

### Auth Routes — `/api/auth`

| Method | Endpoint | Body | Description |
|--------|----------|------|-------------|
| `POST` | `/register` | `{ name, email, password }` | Register a new user |
| `POST` | `/login` | `{ email, password }` | Login and receive JWT token |

**Register response:**
```json
{
  "_id": 1,
  "name": "John Doe",
  "email": "john@example.com",
  "role": "user",
  "token": "eyJhbGci..."
}
```

### Book Routes — `/api/books`

| Method | Endpoint | Query Params | Description |
|--------|----------|-------------|-------------|
| `GET` | `/` | `category`, `search`, `page`, `limit` | Get books with filtering & pagination |
| `GET` | `/categories` | — | Get list of all unique categories |
| `GET` | `/:id` | — | Get single book by ID |
| `POST` | `/` | Book object in body | Create a book *(admin)* |
| `PUT` | `/:id` | Updated fields in body | Update a book *(admin)* |
| `DELETE` | `/:id` | — | Delete a book *(admin)* |

**GET `/api/books` example response:**
```json
{
  "success": true,
  "data": [ { "id": 1, "title": "...", "author": "...", "price": 14.99 } ],
  "pagination": { "total": 55, "page": 1, "pages": 3, "limit": 20 }
}
```

### User Routes — `/api/users` *(Protected — requires Bearer token)*

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/profile` | Get current user's profile + purchased books |

---

## 🧪 White-Box Test Suite

A comprehensive test script validates every layer of the application internally:

```bash
node server/scripts/whitebox_test.js
```

**28 tests across 9 categories:**

| # | Category | Tests |
|---|----------|-------|
| 1 | Environment Variables | PORT, JWT_SECRET, DB_NAME, API key |
| 2 | MySQL Connection | `sequelize.authenticate()` |
| 3 | Table Sync | Books, Users, UserPurchases tables |
| 4 | Book CRUD | Create, FindByPk, Search, Update, toJSON alias, Pagination, Destroy |
| 5 | User Model + bcrypt | Password hashing hook, `toJSON` hides password |
| 6 | `matchPassword()` | Correct password ✅, wrong password ✅ |
| 7 | JWT Auth | Sign, Verify, Tamper detection |
| 8 | Google Books Service | Module loads, graceful empty return without key |
| 9 | Seed Idempotency | `findOrCreate` no duplicates |

Expected: **28/28 PASSED ✅**

---

## 🏗 Architecture Overview

```
Browser (React/Vite :5173)
       │  REST API calls (axios)
       ▼
Express Server (:5000)
  ├── authMiddleware  (JWT verify)
  ├── bookController  (Sequelize Op queries)
  ├── authController  (bcrypt + JWT sign)
  └── userController  (profile + associations)
       │
       ▼
MySQL via Sequelize ORM
  ├── Books    table
  ├── Users    table
  └── UserPurchases  junction table (Many-to-Many)
       │
       ▼ (seed time only)
Google Books API  →  normalizeBook()  →  findOrCreate()
```

---

## 🌟 Features

- **📖 Browse** — Search and filter books by category with live pagination
- **🔍 Book Detail** — Rich book info page with suggested reads
- **🛒 Cart** — Add/remove books, persistent in `localStorage`
- **🔐 Auth** — JWT-based register & login with bcrypt hashed passwords
- **👤 Dashboard** — User profile with reading history
- **🌐 Google Books API** — Real book covers and descriptions seeded automatically
- **✨ Glassmorphism UI** — Premium dark-mode design with micro-animations

---

## 🔧 Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start backend + frontend concurrently |
| `npm run server` | Start backend only (with nodemon) |
| `npm run client` | Start frontend only (Vite) |
| `npm start` | Start backend in production mode |
| `node server/scripts/seedBooks.js` | Seed the MySQL database |
| `node server/scripts/whitebox_test.js` | Run the white-box test suite |

---

## 🛠 Troubleshooting

**`Error: Access denied for user 'root'@'localhost'`**
- Ensure WAMP is running (all services green in taskbar)
- Check `DB_USER` and `DB_PASSWORD` in `server/.env`
- Default WAMP root user has no password — leave `DB_PASSWORD=` empty

**`Error: Unknown database 'ebook_store'`**
- Create the database in phpMyAdmin first (Step 3 above)

**`SequelizeConnectionRefusedError`**
- WAMP MySQL service is not running
- Check port → WAMP MySQL defaults to `3306`

**`Cannot find module '../models'`**
- Run `npm install` from the project root

**Port 5000 already in use**
- Change `PORT=5001` in `server/.env`

---

## 📄 License

MIT — free to use and modify for educational purposes.
