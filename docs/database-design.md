# Database Design — Defect Shield

**Prepared by:** Agent 02 — System Architect & Technical Lead  
**ODM:** Mongoose on MongoDB

---

## 1. Collections & Relationships (10 Models)

1. **`User`**: `name`, `email` (unique index), `passwordHash` (`select: false`), `role` (`developer` | `admin`), `isEmailVerified`, `emailVerificationToken`, `passwordResetToken`, `passwordResetExpires`, `preferences` (`theme`, `aiDetailLevel`, `emailNotifications`, `criticalAlerts`), `lastLoginAt`, timestamps.
2. **`Project`**: `owner` (ref `User`, indexed), `name`, `description`, `language`, `repositoryUrl`, `status` (`active` | `archived`), timestamps. Compound index `{ owner: 1, name: 1 }`.
3. **`Bug`**: `owner` (ref `User`, indexed), `project` (ref `Project`, indexed), `title`, `description`, `errorMessage`, `stackTrace`, `codeSnippet`, `language`, `severity` (`Critical` | `High` | `Medium` | `Low`), `status` (`Open` | `In Progress` | `Fixed` | `Verified` | `Closed`), `aiAnalysis` (ref `AIAnalysis`), `resolvedAt`, timestamps. Indexes on `{ owner: 1, status: 1, severity: 1 }`, `{ project: 1, createdAt: -1 }`, and text index on `title`, `description`, `errorMessage`.
4. **`AIAnalysis`**: `owner` (ref `User`, indexed), `project` (ref `Project`), `bug` (ref `Bug`), `type` (`bug_analysis` | `code_fix` | `code_review` | `test_generation` | `screenshot_analysis`), `language`, `title`, `inputPayload`, `result` (structured validated JSON), `confidence` (`0..100`), `severity`, `errorCategory`, `isSaved`, timestamps. Index `{ owner: 1, type: 1, createdAt: -1 }`.
5. **`CodeSubmission`**: `owner` (ref `User`, indexed), `project` (ref `Project`), `mode` (`fix` | `review`), `language`, `originalCode`, `errorContext`, `correctedCode`, `explanation`, `findings` (array for code review), `approvedByUser` (boolean, default `false`), timestamps.
6. **`TestCase`**: `owner` (ref `User`, indexed), `project` (ref `Project`), `bug` (ref `Bug`), `language`, `framework`, `sourceCode`, `cases` (`[{ category, title, description, input, expectedOutput, testCode }]`), timestamps.
7. **`ChatConversation`**: `owner` (ref `User`, indexed), `project` (ref `Project`), `bug` (ref `Bug`), `title`, `lastMessageAt`, timestamps.
8. **`ChatMessage`**: `conversation` (ref `ChatConversation`, indexed), `owner` (ref `User`, indexed), `role` (`user` | `assistant`), `content`, `codeBlocks`, timestamps.
9. **`ActivityLog`**: `owner` (ref `User`, indexed), `action`, `entityType` (`project` | `bug` | `ai_analysis` | `code_submission` | `test_case` | `auth`), `entityId`, `summary`, `metadata`, timestamps.
10. **`Notification`**: `owner` (ref `User`, indexed), `title`, `message`, `level` (`info` | `warning` | `critical` | `success`), `isRead` (default `false`), `link`, timestamps.

---

## 2. Ownership & Deletion Behavior

- Every document in collections 2–10 stores `owner: ObjectId` referencing `User`.
- All queries and mutations scope by `{ _id, owner: req.user._id }` (unless admin override is explicitly invoked).
- Deleting a `Project` cascades cleanly (deletes or detaches associated `Bug`, `AIAnalysis`, `CodeSubmission`, `TestCase`, `ChatConversation` records inside the controller).
- Deleting a `ChatConversation` deletes all its `ChatMessage` documents.
- Large list endpoints support `page` (default `1`) and `limit` (default `10`, max `100`).
