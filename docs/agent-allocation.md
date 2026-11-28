# Defect Shield — Eight-Agent Organization & Work Allocation

**Product:** Defect Shield — *Find the Defect. Understand the Cause. Ship with Confidence.*  
**Architecture:** MERN Stack (MongoDB, Express.js, React + Vite, Node.js) + Google Gemini API (`@google/genai`)  
**Design System:** Obsidian Signal

---

## Agent Roster & Responsibilities

| ID | Agent Role | Primary Scope | Key Deliverables |
|----|------------|---------------|------------------|
| **AGENT 01** | Product Researcher & Business Analyst | Market/competitor research, user personas, PRD, MoSCoW prioritization | `research/competitor-analysis.md`, `research/user-personas.md`, `research/product-requirements.md`, `research/feature-priorities.md` |
| **AGENT 02** | System Architect & Technical Lead | MERN boundaries, MongoDB schemas, REST API contracts, JWT/RBAC, security architecture, workflows | `docs/system-architecture.md`, `docs/database-design.md`, `docs/api-documentation.md`, `docs/security-architecture.md`, `docs/project-workflows.md` |
| **AGENT 03** | UI/UX Design Director | Obsidian Signal design tokens, typography, spacing, dark/light themes, layout & component specs | `docs/design-system.md`, `docs/ui-guidelines.md`, Tailwind tokens & core UI primitives |
| **AGENT 04** | Senior Frontend Engineer | React + Vite SPA, React Router, TanStack Query, Axios, Recharts, Auth flows, all 14 modules | `client/src/**` |
| **AGENT 05** | Backend & Database Engineer | Express REST API, Mongoose models, Zod validation, JWT/bcrypt, rate limiting, ownership checks, audit logs | `server/models/**`, `server/controllers/**`, `server/routes/**`, `server/middleware/**`, `server/validators/**` |
| **AGENT 06** | AI & Generative AI Engineer | Google Gemini API integration, structured JSON output, prompt engineering, error handling, 6 AI services | `server/services/ai/**` |
| **AGENT 07** | QA, Testing & Cybersecurity Engineer | Unit, integration, API, and E2E tests; OWASP Top 10 audit; input/upload/AI validation | `server/tests/**`, `client/src/**/*.test.*`, `docs/security-audit-report.md`, `docs/test-report.md` |
| **AGENT 08** | DevOps, Integration & Documentation Engineer | Monorepo scripts, `.env.example`, Docker/CI, build verification, README, deployment guide | `README.md`, `.env.example`, `docs/deployment-guide.md`, `docs/integration-report.md`, `docs/release-checklist.md` |

---

## Collaboration & Handoff Protocol

1. **Contract-First Handoff:** Agent 02 freezes REST endpoints, Zod schemas, and response envelopes before Agent 04 and Agent 05 implement in parallel.
2. **Design-Token Lock:** Agent 03 locks `Obsidian Signal` CSS variables and Tailwind theme tokens before Agent 04 builds pages.
3. **AI Safety Boundary:** Agent 06 enforces strict JSON schema validation and never executes user-submitted code; Agent 04 always presents AI fixes as side-by-side diffs requiring explicit developer approval.
4. **Zero-Trust Ownership:** Agent 05 enforces server-side ownership checks (`userId` / `project.owner`) on every query; Agent 07 verifies cross-user isolation with automated negative tests.
5. **Verification Gate:** No module is marked complete until tested against real API/DB behavior and verified by Agent 07 & Agent 08.
