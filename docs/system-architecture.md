# System Architecture — Defect Shield

**Prepared by:** Agent 02 — System Architect & Technical Lead

---

## 1. Architectural Overview

Defect Shield follows a decoupled **MERN (MongoDB, Express.js, React, Node.js)** client-server architecture with a dedicated backend AI orchestration layer powered by the **Google Gemini API (`@google/genai`)**.

```
┌─────────────────────────────────────────────────────────────────────────┐
│                         CLIENT (React + Vite SPA)                       │
│  React Router · TanStack Query · Axios · Tailwind CSS · Recharts        │
│  Obsidian Signal Design System (Dark / Light Theme)                     │
└────────────────────────────────────┬────────────────────────────────────┘
                                     │ HTTPS / JSON (JWT Bearer + CORS)
                                     ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                     SERVER (Node.js + Express.js API)                   │
│  SecurityHeaders (Helmet) · RateLimiter · RequestLogger · ErrorHandler  │
│  authenticateUser (JWT) · validateRequest (Zod) · uploadValidator       │
├─────────────────────────────────────────────────────────────────────────┤
│  Controllers & Domain Services                                          │
│  Auth · Users · Projects · Bugs · Analytics · History · Notifications   │
├─────────────────────────────────────────────────────────────────────────┤
│  AI Orchestration Layer (server/services/ai/*)                          │
│  bugAnalyzerService · codeFixService · codeReviewService                │
│  testCaseService · screenshotAnalysisService · developerChatService     │
└──────────────┬─────────────────────────────────────────┬────────────────┘
               │ Mongoose ODM                            │ @google/genai SDK
               ▼                                         ▼
┌──────────────────────────────┐           ┌──────────────────────────────┐
│     MongoDB / Atlas          │           │     Google Gemini API        │
│  10 Collections + Indexes    │           │  Structured JSON + Vision    │
└──────────────────────────────┘           └──────────────────────────────┘
```

---

## 2. Frontend & Backend Boundaries

- **Frontend (`client/`):** Pure presentation, client routing, TanStack Query server-state caching, optimistic/invalidated updates, form validation, and theme state. Never stores AI API keys, never trusts client-side filtering for security, and never auto-applies AI code edits.
- **Backend (`server/`):** Owns all business logic, authentication, authorization/ownership enforcement, Zod request validation, MongoDB persistence, audit logging, and all Gemini API calls.

---

## 3. Error Handling & Logging Strategy

- **Centralized `AppError`:** Operational errors carry `statusCode`, `code`, and `message`.
- **`errorHandler` Middleware:** Maps Mongoose `ValidationError`, `CastError`, duplicate key (`11000`), Zod errors, JWT errors, and Multer upload errors into a consistent JSON envelope:
  ```json
  {
    "success": false,
    "error": {
      "code": "VALIDATION_ERROR",
      "message": "Human-readable error summary",
      "details": []
    }
  }
  ```
- **Production Safety:** Stack traces are never sent to clients when `NODE_ENV=production`.
- **Operational Logging:** Structured request/error logger + `ActivityLog` collection for user-visible audit trails.
