# REST API Documentation — Defect Shield (`/api/v1`)

**Prepared by:** Agent 02 — System Architect & Technical Lead

All protected routes require `Authorization: Bearer <token>`.  
Standard success envelope: `{ "success": true, "data": ..., "pagination"?: { page, limit, total, totalPages } }`  
Standard error envelope: `{ "success": false, "error": { "code": "...", "message": "...", "details"?: [...] } }`

---

## 1. Auth (`/api/v1/auth`)
- `POST /register` — Register user, return JWT + user profile.
- `POST /login` — Authenticate with email/password, return JWT + user profile.
- `POST /logout` — Invalidate session / log audit event.
- `GET /me` — Get current authenticated user.
- `POST /verify-email` — Verify email with token.
- `POST /forgot-password` — Generate password reset token (returns token in dev/test mode when SMTP is not configured).
- `POST /reset-password` — Reset password using valid token.

## 2. Users (`/api/v1/users`)
- `PATCH /profile` — Update name and preferences (theme, AI detail level, notifications).
- `PATCH /password` — Change password (verifies current password).

## 3. Projects (`/api/v1/projects`)
- `GET /` — List user's projects (paginated, search, language, status filter) with bug counts.
- `POST /` — Create project.
- `GET /:id` — Get project details + associated bugs + project analytics.
- `PATCH /:id` — Update project.
- `DELETE /:id` — Delete project and cascade associated bugs.

## 4. Bugs (`/api/v1/bugs`)
- `GET /` — List user's bugs (paginated, search, `projectId`, `status`, `severity`, `sortBy`, `order`).
- `POST /` — Create bug (auto-creates `ActivityLog` and critical `Notification` if `Critical`).
- `GET /:id` — Get bug details + linked `AIAnalysis`.
- `PATCH /:id` — Update bug (sets `resolvedAt` when moved to `Fixed`/`Verified`/`Closed`).
- `DELETE /:id` — Delete bug.

## 5. AI Services (`/api/v1/ai`)
- `POST /analyze` — AI Bug Analyzer (error, stack trace, code, expected/actual) → saves `AIAnalysis`.
- `POST /fix` — AI Code Fixer (code, language, errorContext) → saves `CodeSubmission` + `AIAnalysis`.
- `POST /review` — AI Code Reviewer (code, language) → saves `CodeSubmission` + `AIAnalysis`.
- `POST /test-cases` — AI Test Case Generator (code, language, framework) → saves `TestCase` + `AIAnalysis`.
- `POST /screenshot` — Screenshot Error Analyzer (`multipart/form-data` image) → saves `AIAnalysis`.
- `GET /chat/conversations` — List user's AI Developer Assistant conversations.
- `POST /chat/conversations` — Create a new conversation (optionally linked to `projectId`/`bugId`).
- `GET /chat/conversations/:id/messages` — Get messages in a conversation.
- `POST /chat/conversations/:id/messages` — Send a message and receive context-aware Gemini reply.
- `DELETE /chat/conversations/:id` — Delete conversation and its messages.

## 6. Analytics, History & Notifications
- `GET /api/v1/analytics/overview` — Dashboard KPIs, severity distribution, weekly trends, recent activity, recent projects.
- `GET /api/v1/analytics/detailed` — Common error types, language distribution, project-wise stats, resolution metrics.
- `GET /api/v1/history` — Searchable/filterable AI analysis history (`language`, `type`, `search`, pagination).
- `PATCH /api/v1/history/:id/save` — Toggle saved/bookmarked status on an analysis.
- `GET /api/v1/notifications` — List user notifications.
- `PATCH /api/v1/notifications/:id/read` — Mark notification as read.
- `PATCH /api/v1/notifications/read-all` — Mark all notifications as read.
