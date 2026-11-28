# Feature Priorities (MoSCoW) — Defect Shield

**Prepared by:** Agent 01 — Product Researcher & Business Analyst

## Must Have (MVP Core — Release 1.0)
- **Authentication & Security:** Registration, login, JWT session, password reset/verification flows, profile management, ownership-enforced APIs.
- **Project & Bug Management:** Full CRUD for Projects and Bugs with status/severity workflows, search, filtering, sorting, and pagination.
- **AI Bug Analyzer:** Structured Gemini analysis of error messages, stack traces, and code with diff comparison and one-click bug creation.
- **AI Code Fixer, Reviewer & Test Generator:** Dedicated workspaces returning structured JSON results, explanations, and saved history.
- **Screenshot Error Analyzer:** Secure image upload + Gemini Vision extraction and fix suggestions.
- **AI Developer Assistant:** Project/bug-aware debugging chat with persisted conversation history.
- **Dashboard & Analytics:** Real MongoDB aggregations for KPIs, severity distribution, trends, and language breakdown.
- **Error History & Settings:** Searchable analysis archive, dark/light theme, AI & notification preferences.
- **Marketing Landing Page:** Obsidian Signal branded landing page with real interface preview.

## Should Have (Included in R1.0 Polish)
- **Activity Audit Log & Notifications:** Automatic `ActivityLog` and `Notification` entries on bug status changes, critical defects, and AI analyses.
- **Demo Seeder:** Realistic, clearly labeled sample dataset for instant evaluation (`npm run seed`).

## Could Have (Future Roadmap — R1.1+)
- GitHub Webhook / PR comment integration.
- Team collaboration & multi-member project RBAC.
- Exportable PDF/Markdown defect reports.

## Won't Have (Explicitly Out of Scope for R1.0)
- Arbitrary server-side execution of user-submitted code (excluded for security; manual verification + diff review enforced).
- Billing/Stripe subscriptions.
