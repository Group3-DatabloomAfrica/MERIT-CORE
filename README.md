# MERIT-CORE

MERIT-CORE is an advanced professional skills verification, assessment, and talent marketplace platform. It empowers members, educational institutions (universities/training providers), and hiring partners with verifiable skill passports, automated assessments, and secure credential tracking.

---

## 🏗️ Architecture & Tech Stack

- **Backend:** Node.js, Express 5, PostgreSQL (`pg`), Helmet, JWT Authentication, Nodemailer.
- **Frontend:** React 19, Vite, Tailwind CSS, React Router v7.
- **Database & Hosting:** Neon PostgreSQL (Lakebase Postgres) with transactional migrations, Render deployment support.

---

## 🔒 Security & Reliability Features

- **ACID Transactions:** Multi-step database operations (such as user registration and skill verification submissions) are wrapped in atomic transactions (`BEGIN`/`COMMIT`/`ROLLBACK`) to eliminate partial writes and orphaned records.
- **Centralized Error Handling:** Standardized error-handling middleware ensuring clean, secure JSON responses across all routes.
- **Proxy-Aware Rate Limiting:** Built-in rate limiting with automatic background bucket cleanup and Express `trust proxy` configuration for robust protection behind load balancers.
- **Resilient Frontend Session Management:** API client utility (`apiFetch`) dispatches custom browser events (`merit:session-expired`) on `401 Unauthorized` responses for graceful UI handling.

---

## 📂 Project Structure

```
MERIT-CORE/
├── backend/
│   ├── middleware/        # Auth, organization access, rate limiting, error handling
│   ├── migrations/        # SQL migration files
│   ├── routes/            # API route controllers (auth, skills, assessments, etc.)
│   ├── db.js              # PostgreSQL pool connection (Neon / Render)
│   ├── server.js          # Express application entry point
│   └── runMigration.js    # Migration runner script
├── frontend/
│   ├── src/
│   │   ├── components/    # Reusable UI components & navigation
│   │   ├── pages/         # Dashboard, authentication, profile & skill pages
│   │   ├── lib/           # API fetch utility & protected routes
│   │   ├── App.jsx        # Root component & routing
│   │   └── main.jsx       # React entry point
│   └── package.json
└── specs/                 # Spec-driven development feature specifications & plans
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js (v18+)
- PostgreSQL / Neon database connection string

### 1. Backend Setup
```bash
cd backend
npm install
npm start
```

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

---

## 📜 Database Migrations
To run database schema migrations against your Neon database:
```bash
node backend/runMigration.js
```

---

## 📄 License
ISC
