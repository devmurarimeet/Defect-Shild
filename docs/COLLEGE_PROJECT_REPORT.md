# Defect Shield — Complete College Project Report Reference

**Project Title:** Defect Shield — *AI-Powered Software Debugging & Defect Management Platform*  
**Tagline:** *Find the Defect. Understand the Cause. Ship with Confidence.*  
**Technology Stack:** MERN Stack (MongoDB, Express.js, React 19 + Vite, Node.js) + Google Gemini API (`gemini-2.5-flash`)  
**Design System:** Aurora Purple (`#FFFFFF`, `#F3F0FF`, `#171A3B`, `#7138E8`, `#9B6DFF`, `#FF851B`)

---

## Abstract
Independent developers, students, and small engineering teams frequently lack dedicated QA engineers or enterprise debugging tools. Defect Shield is a full-stack MERN SaaS platform that unifies defect lifecycle management with structured AI-assisted debugging. Developers can submit error messages, stack traces, source code, or error screenshots to receive structured root-cause analysis, side-by-side code fixes requiring explicit approval, code quality/security reviews, specification-first test case suites, and context-aware assistant guidance—all backed by MongoDB persistence, JWT authentication, and real-time analytics.

---

## Chapter 1: Introduction & Problem Statement
- **Problem:** Developers waste significant time context-switching between terminal stack traces, browser DevTools screenshots, generic AI chatbots, and issue trackers without preserving root-cause history or regression tests.
- **Objectives:**
  1. Provide a unified workspace for project tracking, bug management, and AI-assisted debugging.
  2. Return structured, schema-validated Gemini AI diagnostics rather than unstructured chat text.
  3. Enforce developer-in-the-loop safety (side-by-side diffs, no automatic code overwrite or server-side code execution).
  4. Track real defect metrics (resolution rate, severity distribution, test pass rate, code quality score).

---

## Chapter 2: Competitor / Literature Comparison

| Feature | Sentry | SonarQube | GitHub Issues | **Defect Shield** |
|---------|--------|-----------|---------------|-------------------|
| Setup Overhead | SDK + DSN required | Server + CI scanner | Repo-coupled | Zero-SDK web workspace |
| Root Cause Analysis | Stack grouping | Static lint rules | Manual | Structured Gemini RCA |
| Safe Code Fix Diff | Paid tier | Remediation hints | None | Side-by-side diff + approval |
| Test Case Generation | No | No | No | Positive, negative, boundary, edge |
| Screenshot Error OCR | No | No | Attachment only | Gemini Vision error extraction |
| Defect Lifecycle | Basic states | Quality gates | Open/Closed | Open → In Progress → Fixed/Resolved → Verified → Closed |

---

## Chapter 3: System Requirements

### Software & Technology Stack
- **Frontend:** React 19, Vite, Tailwind CSS v4, React Router DOM, TanStack Query, Axios, Recharts, Framer Motion, Lucide React.
- **Backend:** Node.js (v22+), Express.js, Mongoose ODM, JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, Zod, Helmet, Multer, Express Rate Limit.
- **Database:** MongoDB / MongoDB Atlas (`mongodb-memory-server` supported for local/testing).
- **AI Engine:** Google Gemini API (`gemini-2.5-flash`) via REST `x-goog-api-key` integration.
- **Testing:** Vitest, Supertest, React Testing Library, Playwright.

### Functional Modules (14 Modules)
1. **3D Landing Page** (`LandingPage.jsx`)
2. **Authentication** (`Register`, `Login`, `Forgot Password`, `Reset Password`, `Verify Email`)
3. **Developer Dashboard** (`DashboardPage.jsx`)
4. **Project Management** (`ProjectsPage.jsx`, `ProjectDetailPage.jsx`)
5. **AI Bug Analyzer** (`BugAnalyzerPage.jsx`)
6. **AI Code Fixer** (`CodeFixerPage.jsx`)
7. **AI Code Reviewer** (`CodeReviewerPage.jsx`)
8. **AI Test Case Generator / Test Studio** (`TestGeneratorPage.jsx`)
9. **Bug Management** (`BugsPage.jsx`, `BugDetailPage.jsx`)
10. **Error History** (`ErrorHistoryPage.jsx`)
11. **AI Developer Assistant** (`DevAssistantPage.jsx`)
12. **Screenshot Error Analyzer** (`ScreenshotAnalyzerPage.jsx`)
13. **Analytics** (`AnalyticsPage.jsx`)
14. **Settings & Profile** (`SettingsPage.jsx`)

---

## Chapter 4: System Architecture & Workflows

```text
React + Vite SPA (Aurora Purple 3D UI)
        │  HTTPS / JSON + JWT Bearer Token
        ▼
Express.js REST API (/api/v1/*)
  ├── Security Middleware (Helmet, CORS, Rate Limiter, NoSQL Sanitizer, Zod)
  ├── Domain Controllers (Auth, Users, Projects, Bugs, Analytics, History, Notifications)
  └── AI Services Layer (server/services/ai/*)
        ├──► MongoDB (10 Mongoose Collections)
        └──► Google Gemini API (gemini-2.5-flash, Structured JSON & Vision)
```

*(Detailed diagrams and workflow descriptions are available in [system-architecture.md](file:///d:/Workspace/Defect%20Shild/docs/system-architecture.md) and [project-workflows.md](file:///d:/Workspace/Defect%20Shild/docs/project-workflows.md).)*

---

## Chapter 5: Database Design (10 MongoDB Collections)
1. `User` — account credentials (`passwordHash`), `role`, `jobTitle`, `preferences`, `isDemo`
2. `Project` — `owner`, `name`, `description`, `language`, `techStack`, `teamMembers`, `status`
3. `Bug` — `owner`, `project`, `bugCode`, `title`, `category`, `severity`, `priority`, `status`, `errorMessage`, `stackTrace`, `codeSnippet`, `assignedTo`, `resolutionNotes`, `resolvedAt`
4. `AIAnalysis` — `owner`, `project`, `bug`, `type`, `language`, `inputPayload`, `result`, `confidence`, `severity`, `errorCategory`, `isSaved`
5. `CodeSubmission` — `mode` (`fix`/`review`), `originalCode`, `correctedCode`, `qualityScore`, `findings`, `approvedByUser`
6. `TestCase` — `language`, `framework`, `sourceCode`, `unitTestSuiteCode`, `executionStatus`, `cases[]` (`category`, `input`, `expectedOutput`, `actualResult`, `defectDetected`, `status`)
7. `ChatConversation` — `owner`, `project`, `bug`, `title`, `lastMessageAt`
8. `ChatMessage` — `conversation`, `role` (`user`/`assistant`), `content`
9. `ActivityLog` — `owner`, `action`, `entityType`, `entityId`, `summary`
10. `Notification` — `owner`, `title`, `message`, `level`, `isRead`, `link`

*(Full schema details in [database-design.md](file:///d:/Workspace/Defect%20Shild/docs/database-design.md).)*

---

## Chapter 6: Security & AI Engineering Highlights
- **OWASP Controls:** `bcryptjs` (12 salt rounds), JWT Bearer auth, strict server-side `owner: req.user._id` scoping on all queries, Zod input validation, `$`-operator NoSQL injection sanitization, Helmet HTTP headers, CORS allowlist, and rate limiting.
- **Upload Hardening:** Multer memory storage restricted to `PNG`, `JPEG`, and `WEBP` up to `5 MB`.
- **AI Safety:** `GEMINI_API_KEY` resides strictly on the backend; user-submitted code is never executed on the server; Test Studio traces intended vs. actual output without falsifying unexecuted test passes (`Generated Tests – Not Executed`).

---

## Chapter 7: Testing & Verification Results
- **Backend Integration & Security (`server/tests/api.test.js`):** `6 / 6` passed (Vitest + Supertest + `mongodb-memory-server`).
- **Frontend Component Test (`client/src/test/App.test.jsx`):** `1 / 1` passed (Vitest + React Testing Library).
- **End-to-End Browser Suite (`e2e/defect-shield.spec.js`):** `2 / 2` passed (Playwright + Headless Chromium across desktop `1440px`/`1280px` and mobile `390px`/`360px` viewports with zero page errors).
- **Production Build (`npm --prefix client run build`):** Succeeded (`2570` modules transformed).

---

## Chapter 8: Conclusion & Future Scope
- **Conclusion:** Defect Shield successfully integrates full-stack defect tracking with structured Gemini AI diagnostics in a secure, responsive, production-oriented MERN application.
- **Future Scope:** GitHub webhook & PR comment integration, multi-member team RBAC invitations, isolated container sandbox for automated test execution, and PDF/Markdown defect report export.

---

## Viva / Presentation Q&A Preparation
1. **Why MERN Stack?** Single-language JavaScript/JSON across React, Express, and MongoDB simplifies schema sharing, rapid iteration, and real-time analytics aggregations.
2. **How do you prevent unauthorized access to other users' bugs/projects?** Every protected route runs `authenticateUser` (JWT) and every Mongoose query filters by `owner: req.user._id`. Verified with negative cross-user tests (`404`).
3. **Why not auto-apply AI code fixes or execute user code on the server?** Executing untrusted user/AI code creates Remote Code Execution (RCE) risk; Defect Shield shows side-by-side diffs requiring explicit developer approval.
4. **How do you validate AI outputs?** Every Gemini response is parsed as JSON and validated with Zod schemas before saving to MongoDB or rendering in the UI.
5. **How did you solve the AI Test Case Generator bug-assertion issue?** Updated the prompt and schema in `testCaseService.js` to compute `expectedOutput` from intended specification independently of the buggy code's `actualResult`, flagging `defectDetected: true` and marking unexecuted tests `Not Executed`.
