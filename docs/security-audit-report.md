# Security Audit Report — Defect Shield

**Prepared by:** Agent 07 — QA, Testing & Cybersecurity Engineer

| Control | Implementation | Verification |
|---------|----------------|--------------|
| **Authentication** | JWT Bearer (`jsonwebtoken`) + `bcryptjs` (12 rounds) | Verified unauthenticated `401` and hidden `passwordHash` in `server/tests/api.test.js` |
| **Access Control / Ownership** | Every query scopes by `owner: req.user._id` | Verified cross-user `404` isolation on projects in `server/tests/api.test.js` |
| **Input Validation** | `validateRequest` with Zod schemas on all POST/PATCH routes | Verified `400 VALIDATION_ERROR` on malformed payloads |
| **NoSQL Injection** | `sanitizeNoSQL` strips `$`-prefixed & prototype keys; regex escaped | Verified `$gt` operator rejection in `server/tests/api.test.js` |
| **File Upload Security** | Multer memory storage, 5 MB limit, PNG/JPEG/WEBP allowlist | Verified `400` rejection of `.exe` upload & `201` acceptance of PNG |
| **HTTP Headers & CORS** | `helmet()` + explicit `CLIENT_URL` CORS allowlist | Configured in `server/app.js` |
| **Rate Limiting** | `express-rate-limit` on `/api`, `/auth`, and `/ai` routes | Configured in `server/middleware/rateLimiter.js` |
| **AI Safety** | Backend-only `GEMINI_API_KEY`, Zod output validation, zero code execution | Verified in `server/services/ai/*` |

**Advisory Note:** `npm install` flagged `multer@1.4.5-lts.2` as deprecated with known 1.x advisories; upgrading `multer` to `2.x` is recommended prior to public production launch.
