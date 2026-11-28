# Defect Shield

> **Find the Defect. Understand the Cause. Ship with Confidence.**

Defect Shield is a production-oriented MERN Stack SaaS platform that helps independent developers, freelancers, and small engineering teams diagnose software errors, understand root causes, generate safe code fixes, review code quality, create test cases, analyze error screenshots, and manage defect lifecycles.

---

## Tech Stack

- **Frontend:** React 19, Vite, Tailwind CSS v4, React Router, TanStack Query, Axios, Lucide React, Recharts (`Obsidian Signal` Design System)
- **Backend:** Node.js, Express.js, Mongoose ODM, JWT, bcryptjs, Zod, Helmet, Multer, Express Rate Limit
- **Database:** MongoDB / MongoDB Atlas (10 collections with ownership & query indexes)
- **AI Engine:** Google Gemini API (`@google/genai`) with structured JSON validation
- **Testing:** Vitest, Supertest, MongoDB Memory Server, React Testing Library

---

## Project Structure

```text
defect-shield/
├── client/                 # React + Vite SPA
│   └── src/
│       ├── components/     # Reusable UI, CodeDiffViewer, AppLayout
│       ├── contexts/       # AuthContext, ThemeContext
│       ├── pages/          # 14 application modules
│       ├── routes/         # ProtectedRoute guard
│       ├── services/       # Axios API client
│       └── styles/         # Obsidian Signal CSS tokens
├── server/                 # Express.js REST API
│   ├── config/             # Environment & MongoDB connection
│   ├── controllers/        # Domain & AI controllers
│   ├── middleware/         # Auth, Zod validation, security, rate limiting, upload
│   ├── models/             # 10 Mongoose schemas
│   ├── routes/             # /api/v1/* modular routers
│   ├── services/ai/        # 6 dedicated Gemini AI services
│   ├── validators/         # Zod request schemas
│   ├── scripts/            # Demo database seeder
│   └── tests/              # Supertest + Vitest integration suite
├── docs/                   # Architecture, DB, API, Security, Design System, Release docs
├── research/               # Competitor analysis, Personas, PRD, Priorities
├── .env.example
└── package.json
```

---

## Quick Start

### 1. Prerequisites
- Node.js `>= 20`
- MongoDB Atlas URI (or local MongoDB; in-memory fallback is supported in development)
- Google Gemini API key from Google AI Studio

### 2. Install Dependencies
```bash
npm install
npm --prefix server install
npm --prefix client install
```

### 3. Configure Environment Variables
Copy `.env.example` to `server/.env` and fill in `MONGODB_URI`, `JWT_SECRET`, and `GEMINI_API_KEY`.

### 4. Seed Demo Data (Optional)
```bash
npm run seed
```
Creates a demo account (`demo@defectshield.dev` / `DemoShield123!`) with sample projects, bugs, and an AI analysis.

### 5. Run Development Servers
```bash
npm run dev
```
- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:5000/api/v1`

### 6. Run Tests & Production Build
```bash
npm test
npm run build
```
