# Defect Shield — Demo Data Integration Report

**Seeder Location:** [server/seed/seedDemoData.js](file:///d:/Workspace/Defect%20Shild/server/seed/seedDemoData.js) (invoked via [server/scripts/seed.js](file:///d:/Workspace/Defect%20Shild/server/scripts/seed.js) and `AUTO_SEED_DEMO=true` in development)  
**Primary Demo Account:** `demo@defectshield.dev` / `DemoShield123!`

---

## 1. Seeded Record Counts
- **Demo Users Created:** `5` (`Admin`, `Senior Developer`, `Frontend Developer`, `Backend Developer`, `QA Engineer`) — passwords hashed with `bcryptjs` (12 salt rounds), marked `isDemo: true`.
- **Projects Created:** `8` (`E-Commerce Platform`, `Portfolio Website`, `Banking Dashboard`, `Food Delivery Application`, `Hospital Management API`, `SaaS CRM Platform`, `Inventory Management System`, `Social Media Dashboard`).
- **Bug Records Created:** `30` (`DS-101` through `DS-130`) across all 8 defect categories (`Frontend Errors`, `Backend Errors`, `Database Errors`, `API Errors`, `Authentication Errors`, `Performance Issues`, `Security Issues`, `UI/UX Issues`), yielding `14` Open/In Progress, `16` Resolved/Fixed/Closed, and `4` active Critical issues.
- **AI Bug Analysis Records Created:** `15` simulated `bug_analysis` records in `AIAnalysis` (`isDemo: true`, clearly labeled `[DEMO]` and never presented as live Gemini output).
- **Code Fix Records Created:** `10` `CodeSubmission` (`mode: 'fix'`) records + `10` `AIAnalysis` (`code_fix`) entries.
- **Code Review Records Created:** `10` `CodeSubmission` (`mode: 'review'`) records with quality, readability, performance, and security scores (`83/100` avg) + `10` `AIAnalysis` (`code_review`) entries.
- **Total `AIAnalysis` History Records:** `35`.
- **Test Cases Created:** `20` test cases (`TC-101`–`TC-120`) across `5` `TestCase` suites (`Passed`, `Failed`, `Pending` → `60%` pass rate).
- **Activity Records Created:** `20` `ActivityLog` entries + `2` `Notification` records + `1` `ChatConversation` with `2` `ChatMessage` entries.

## 2. Database Collections & Backward-Compatible Schema Updates
Added `isDemo: Boolean` and optional demo metadata fields without breaking existing APIs or real user data:
- [User.js](file:///d:/Workspace/Defect%20Shild/server/models/User.js): `jobTitle`, `initials`, `accountStatus`, `isDemo`, `lastActiveAt`
- [Project.js](file:///d:/Workspace/Defect%20Shild/server/models/Project.js): `techStack`, `teamMembers`, `isDemo`
- [Bug.js](file:///d:/Workspace/Defect%20Shild/server/models/Bug.js): `bugCode`, `category`, `priority`, `assignedTo`, `reportedBy`, `resolutionNotes`, `isDemo`, plus `'Resolved'` added to `BUG_STATUSES`
- [AIAnalysis.js](file:///d:/Workspace/Defect%20Shild/server/models/AIAnalysis.js), [CodeSubmission.js](file:///d:/Workspace/Defect%20Shild/server/models/CodeSubmission.js), [TestCase.js](file:///d:/Workspace/Defect%20Shild/server/models/TestCase.js), [ActivityLog.js](file:///d:/Workspace/Defect%20Shild/server/models/ActivityLog.js)

## 3. Connected API Endpoints & UI Indicators
- **Analytics:** `GET /api/v1/analytics/overview` and `GET /api/v1/analytics/detailed` ([analytics.controller.js](file:///d:/Workspace/Defect%20Shild/server/controllers/analytics.controller.js)) dynamically aggregate `totalProjects`, `openBugs`, `resolvedBugs`, `criticalDefects`, `testPassRate`, `avgCodeQuality`, `avgResolutionHours`, `weeklyTrends`, `severityDistribution`, and `codeQualityTrends` from MongoDB.
- **UI Separation:** Subtle `Demo Data` badge rendered in [AppLayout.jsx](file:///d:/Workspace/Defect%20Shild/client/src/components/layout/AppLayout.jsx) for demo accounts and in [ErrorHistoryPage.jsx](file:///d:/Workspace/Defect%20Shild/client/src/pages/ErrorHistoryPage.jsx) for simulated demo analyses. Newly registered real users start with clean, isolated workspaces (`owner: req.user._id`).

## 4. Tests Executed & Results
- **Live API Overview Verification:** Confirmed `PROJECTS=8`, `BUGS=30`, `OPEN=14`, `RESOLVED=16`, `CRIT=4`, `TEST_PASS=60%`, `QUALITY=83`, `ANALYSES=35`.
- **Backend Integration & Security (`npm --prefix server test`):** `6 / 6` passed.
- **Frontend Component Test (`npm --prefix client test`):** `1 / 1` passed.
- **Vite Production Build (`npm --prefix client run build`):** Succeeded (`2569` modules transformed).
- **Playwright E2E (`npm run test:e2e`):** `2 / 2` passed (`11.3s`, zero page errors).

## 5. Known Limitations
- In local `USE_IN_MEMORY_DB=true` mode, restarting the Node process resets the in-memory store and re-runs `seedDemoData` automatically; connect a persistent `MONGODB_URI` in `server/.env` to persist mutations across server restarts.
- Live Gemini AI calls require setting `GEMINI_API_KEY` in `server/.env`.
