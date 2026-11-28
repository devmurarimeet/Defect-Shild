# Security Architecture — Defect Shield

**Prepared by:** Agent 02 — System Architect & Technical Lead

---

## OWASP Top 10 & Defense-in-Depth Controls

1. **Broken Access Control (A01):**
   - `authenticateUser` verifies JWT signature, expiration, and active user existence on every protected route.
   - Ownership checks (`owner: req.user._id`) enforced at the database query level for all `Project`, `Bug`, `AIAnalysis`, `CodeSubmission`, `TestCase`, `ChatConversation`, and `Notification` operations.
2. **Cryptographic Failures (A02):**
   - Passwords hashed with `bcrypt` (cost factor `12`).
   - `passwordHash`, `passwordResetToken`, and `emailVerificationToken` excluded from default Mongoose projections and JSON responses.
   - `GEMINI_API_KEY` and `JWT_SECRET` live exclusively in backend environment variables.
3. **Injection & NoSQL Injection (A03):**
   - Strict **Zod** schema validation (`validateRequest`) strips unknown fields and enforces types/lengths.
   - Custom NoSQL sanitization middleware strips `$`-prefixed keys and prototype pollution keys (`__proto__`, `constructor`) from `req.body`, `req.query`, and `req.params`.
   - Regex search inputs are escaped before constructing MongoDB `$regex` queries.
4. **Insecure Design & AI Safety (A04):**
   - User-submitted code is **never** executed on the server.
   - AI responses are parsed into strict schemas and validated before persistence or display.
   - AI code fixes require explicit developer review/approval via diff UI.
5. **Security Misconfiguration (A05):**
   - `helmet` sets secure HTTP headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, etc.).
   - Explicit `cors` allowlist via `CLIENT_URL`.
   - Production error handler hides internal stack traces.
6. **File Upload Hardening:**
   - Multer memory storage with strict MIME allowlist (`image/png`, `image/jpeg`, `image/webp`) and `5 MB` max file size.
7. **Rate Limiting:**
   - General API limiter (`120 req / 15 min` per IP) and stricter AI/Auth limiters (`20 req / 15 min` for auth, `30 req / 15 min` for AI endpoints).
