# Project Workflows — Defect Shield

**Prepared by:** Agent 02 — System Architect & Technical Lead

---

## 1. AI Bug Analysis → Bug Lifecycle Workflow
1. Developer opens **AI Bug Analyzer** (`/app/analyzer`), selects a Project (optional) and Language, and submits error title, message, stack trace, source code, and expected/actual behavior.
2. Backend validates input via Zod, calls `bugAnalyzerService` (Gemini structured JSON), validates output, and persists an `AIAnalysis` record + `ActivityLog`.
3. UI displays structured Root Cause, Severity, Confidence, Explanation, Side-by-Side Diff, and Prevention Tips.
4. Developer can **Copy Fix**, **Create Bug Report** (pre-filled `Bug` linked to `AIAnalysis`), or **Ask Follow-Up** (opens **AI Developer Assistant** with bug context).

## 2. Code Fixer & Code Reviewer Workflow
1. Developer pastes code into **AI Code Fixer** or **AI Code Reviewer**.
2. Backend runs `codeFixService` / `codeReviewService`, stores `CodeSubmission` (`approvedByUser: false`) and `AIAnalysis`.
3. UI renders before/after diff or categorized severity findings. Developer explicitly reviews and copies/approves changes.

## 3. Screenshot Error Analysis Workflow
1. Developer drops a PNG/JPG/WEBP screenshot into **Screenshot Analyzer** (`/app/screenshot`).
2. `uploadValidator` verifies MIME type and size (`<= 5 MB`).
3. `screenshotAnalysisService` sends the base64 image + prompt to Gemini Vision, extracts the error text, explains the cause, and returns suggested fixes.
