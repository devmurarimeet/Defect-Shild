import { connectDatabase, disconnectDatabase } from '../config/db.js';
import User from '../models/User.js';
import Project from '../models/Project.js';
import Bug from '../models/Bug.js';
import AIAnalysis from '../models/AIAnalysis.js';
import CodeSubmission from '../models/CodeSubmission.js';
import TestCase from '../models/TestCase.js';
import ChatConversation from '../models/ChatConversation.js';
import ChatMessage from '../models/ChatMessage.js';
import ActivityLog from '../models/ActivityLog.js';
import Notification from '../models/Notification.js';

const daysAgo = (n) => new Date(Date.now() - n * 24 * 60 * 60 * 1000);

export async function seedDemoData({ manageConnection = true } = {}) {
  if (process.env.NODE_ENV === 'production' && process.env.ALLOW_DEMO_SEED !== 'true') {
    console.warn('[Seed] Skipping demo seed in production (set ALLOW_DEMO_SEED=true to override).');
    return;
  }

  if (manageConnection) {
    await connectDatabase();
  }

  // 1. Seed 5 Demo Users (Admin, Senior Developer, Frontend Developer, Backend Developer, QA Engineer)
  const demoUsersSpec = [
    {
      name: 'Maya Lin (Demo)',
      email: 'demo@defectshield.dev',
      role: 'admin',
      jobTitle: 'Admin',
      initials: 'ML',
      createdAt: daysAgo(45),
    },
    {
      name: 'Arjun Mehta',
      email: 'arjun.senior@defectshield.dev',
      role: 'developer',
      jobTitle: 'Senior Developer',
      initials: 'AM',
      createdAt: daysAgo(40),
    },
    {
      name: 'Sofia Chen',
      email: 'sofia.frontend@defectshield.dev',
      role: 'developer',
      jobTitle: 'Frontend Developer',
      initials: 'SC',
      createdAt: daysAgo(35),
    },
    {
      name: 'Marcus Vance',
      email: 'marcus.backend@defectshield.dev',
      role: 'developer',
      jobTitle: 'Backend Developer',
      initials: 'MV',
      createdAt: daysAgo(32),
    },
    {
      name: 'Elena Rostova',
      email: 'elena.qa@defectshield.dev',
      role: 'developer',
      jobTitle: 'QA Engineer',
      initials: 'ER',
      createdAt: daysAgo(28),
    },
  ];

  const passwordHash = await User.hashPassword('DemoShield123!');
  const users = [];
  for (const spec of demoUsersSpec) {
    let existing = await User.findOne({ email: spec.email });
    if (!existing) {
      existing = await User.create({
        ...spec,
        passwordHash,
        isEmailVerified: true,
        isDemo: true,
        accountStatus: 'Active',
        lastActiveAt: daysAgo(0),
      });
    }
    users.push(existing);
  }

  const primaryOwner = users[0];
  await seedWorkspaceForUser({ ownerId: primaryOwner._id, manageConnection });
}

/**
 * Seed realistic interconnected demo projects, bugs, AI history, tests, and activity
 * for a specific user workspace (idempotent).
 */
export async function seedWorkspaceForUser({ ownerId, manageConnection = false }) {
  const existingDemoProjects = await Project.countDocuments({ owner: ownerId, isDemo: true });
  if (existingDemoProjects > 0) {
    console.log('[Seed] Demo dataset already present for owner', ownerId.toString());
    if (manageConnection) await disconnectDatabase();
    return { alreadySeeded: true };
  }

  const primaryOwner = { _id: ownerId };

  // 2. Seed 8 Realistic Software Projects
  const projectSpecs = [
    {
      name: 'E-Commerce Platform',
      description: 'Multi-vendor storefront, Stripe checkout webhooks, and cart pricing engine.',
      language: 'JavaScript',
      techStack: ['React', 'Node.js', 'Express', 'MongoDB', 'Stripe'],
      teamMembers: ['Maya Lin (Demo)', 'Sofia Chen', 'Marcus Vance'],
      repositoryUrl: 'https://github.com/defect-shield-demo/ecommerce-platform',
      createdAt: daysAgo(30),
    },
    {
      name: 'Portfolio Website',
      description: 'Interactive developer portfolio with MDX case studies and contact API.',
      language: 'TypeScript',
      techStack: ['React', 'Vite', 'Tailwind CSS', 'TypeScript'],
      teamMembers: ['Sofia Chen', 'Maya Lin (Demo)'],
      repositoryUrl: 'https://github.com/defect-shield-demo/portfolio-web',
      createdAt: daysAgo(26),
    },
    {
      name: 'Banking Dashboard',
      description: 'Real-time ledger analytics, wire transfer approvals, and audit trails.',
      language: 'TypeScript',
      techStack: ['React', 'TypeScript', 'Node.js', 'Recharts'],
      teamMembers: ['Arjun Mehta', 'Sofia Chen', 'Elena Rostova'],
      repositoryUrl: 'https://github.com/defect-shield-demo/banking-dashboard',
      createdAt: daysAgo(24),
    },
    {
      name: 'Food Delivery Application',
      description: 'Live order dispatch, courier geo-tracking, and restaurant menu sync.',
      language: 'JavaScript',
      techStack: ['React', 'Express', 'Socket.io', 'MongoDB'],
      teamMembers: ['Marcus Vance', 'Sofia Chen', 'Elena Rostova'],
      createdAt: daysAgo(20),
    },
    {
      name: 'Hospital Management API',
      description: 'HIPAA-aware patient scheduling, lab results ingestion, and RBAC gateway.',
      language: 'Python',
      techStack: ['Python', 'FastAPI', 'MongoDB', 'Redis'],
      teamMembers: ['Arjun Mehta', 'Marcus Vance'],
      repositoryUrl: 'https://github.com/defect-shield-demo/hospital-api',
      createdAt: daysAgo(18),
    },
    {
      name: 'SaaS CRM Platform',
      description: 'B2B pipeline management, email sequencing, and revenue forecasting.',
      language: 'JavaScript',
      techStack: ['React', 'TanStack Query', 'Node.js', 'MongoDB'],
      teamMembers: ['Maya Lin (Demo)', 'Arjun Mehta', 'Elena Rostova'],
      createdAt: daysAgo(15),
    },
    {
      name: 'Inventory Management System',
      description: 'Warehouse SKU reservation, barcode scanner sync, and low-stock alerts.',
      language: 'Java',
      techStack: ['Java', 'Spring Boot', 'MongoDB', 'Docker'],
      teamMembers: ['Marcus Vance', 'Elena Rostova'],
      createdAt: daysAgo(12),
    },
    {
      name: 'Social Media Dashboard',
      description: 'Scheduled post queues, engagement metrics, and OAuth token refresh.',
      language: 'Go',
      techStack: ['Go', 'React', 'Redis', 'MongoDB'],
      teamMembers: ['Arjun Mehta', 'Sofia Chen'],
      createdAt: daysAgo(9),
    },
  ];

  const projects = await Project.create(
    projectSpecs.map((p) => ({ ...p, owner: primaryOwner._id, isDemo: true, status: 'active' }))
  );

  // 3. Seed 30 Realistic Bugs across all 8 categories
  const bugTemplates = [
    ['DS-101', 0, 'Webhook crashes on guest checkout events', 'Backend Errors', 'Critical', 'P0', 'Open', 'JavaScript', "TypeError: Cannot read properties of undefined (reading 'id')", 'at processWebhook (webhookController.js:42:18)', 'const customerId = event.data.object.customer.id;', 'Marcus Vance', 'Elena Rostova', 0, ''],
    ['DS-102', 2, 'Wire transfer double-submit on slow 3G network', 'API Errors', 'Critical', 'P0', 'In Progress', 'TypeScript', '409 Conflict: Duplicate idempotency key missed', 'at submitTransfer (transferApi.ts:88:11)', 'await api.post("/transfers", payload);', 'Arjun Mehta', 'Elena Rostova', 1, ''],
    ['DS-103', 4, 'JWT role claim not re-validated after user downgrade', 'Security Issues', 'Critical', 'P0', 'Open', 'Python', 'AuthorizationError: Stale admin role accepted', 'at verify_scope (auth_guard.py:54)', 'if token.role == "admin": return True', 'Arjun Mehta', 'Maya Lin (Demo)', 1, ''],
    ['DS-104', 6, 'OptimisticLockingFailureException during flash sale', 'Database Errors', 'Critical', 'P0', 'In Progress', 'Java', 'ObjectOptimisticLockingFailureException: Row updated by another tx', 'at StockService.reserve(StockService.java:114)', 'inventoryRepo.save(sku);', 'Marcus Vance', 'Elena Rostova', 2, ''],
    ['DS-105', 3, 'Order map marker freezes when courier loses GPS', 'Frontend Errors', 'High', 'P1', 'Open', 'JavaScript', 'RangeError: Invalid LatLng object: (NaN, NaN)', 'at MapPin.render (CourierMap.jsx:67:9)', 'marker.setLatLng([lat, lng]);', 'Sofia Chen', 'Elena Rostova', 2, ''],
    ['DS-106', 5, 'N+1 MongoDB query slows CRM pipeline board to 4.2s', 'Performance Issues', 'High', 'P1', 'Resolved', 'JavaScript', 'SlowQueryWarning: 142 sequential findOne calls', 'at listDeals (dealController.js:31:5)', 'for (const d of deals) { await Contact.findById(d.contactId); }', 'Marcus Vance', 'Arjun Mehta', 3, 'Replaced loop with $lookup aggregation pipeline; latency dropped to 65ms.'],
    ['DS-107', 7, 'OAuth refresh token race condition logs out active users', 'Authentication Errors', 'High', 'P1', 'Resolved', 'Go', '401 Unauthorized: Refresh token already rotated', 'at RefreshHandler (oauth.go:79)', 'newTok, err := client.Refresh(ctx, tok)', 'Arjun Mehta', 'Maya Lin (Demo)', 4, 'Added singleflight mutex lock per user session during token refresh.'],
    ['DS-108', 1, 'Mobile navbar overlaps hero headline at 360px width', 'UI/UX Issues', 'Medium', 'P2', 'Resolved', 'TypeScript', 'LayoutOverflow: horizontal scrollWidth 412px > 360px', 'at HeroBanner.tsx:29', 'className="w-[400px] whitespace-nowrap"', 'Sofia Chen', 'Elena Rostova', 5, 'Switched to responsive max-w-full and flex-wrap.'],
    ['DS-109', 0, 'Promo code discount allows negative cart subtotal', 'Backend Errors', 'High', 'P1', 'Fixed', 'JavaScript', 'ValidationError: totalAmount (-12.50) < 0', 'at applyCoupon (cartService.js:91)', 'return subtotal - coupon.amount;', 'Marcus Vance', 'Elena Rostova', 4, 'Clamped discount amount to Math.max(0, subtotal - coupon.amount).'],
    ['DS-110', 2, 'CSV statement export drops leading zeros in account IDs', 'Frontend Errors', 'Low', 'P3', 'Closed', 'TypeScript', 'FormatMismatch: 004819 exported as 4819', 'at exportCsv (csvHelper.ts:18)', 'row.join(",")', 'Sofia Chen', 'Arjun Mehta', 6, 'Quoted string columns with explicit text formatting.'],
    ['DS-111', 3, 'Push notification payload truncated on Android 14', 'API Errors', 'Medium', 'P2', 'Open', 'JavaScript', 'PayloadTooLargeError: FCM data > 4096 bytes', 'at sendOrderPush (notify.js:44)', 'fcm.send({ data: fullOrderObject })', 'Marcus Vance', 'Elena Rostova', 1, ''],
    ['DS-112', 4, 'Asyncio Redis worker hangs on dropped TCP socket', 'Performance Issues', 'High', 'P1', 'In Progress', 'Python', 'TimeoutError: Redis BLPOP blocked indefinitely', 'at fetch_job (worker.py:23)', 'await redis.blpop("lab_jobs")', 'Arjun Mehta', 'Marcus Vance', 2, ''],
    ['DS-113', 5, 'XSS payload rendered in unescaped CRM note preview', 'Security Issues', 'Critical', 'P0', 'Resolved', 'JavaScript', 'SecurityAudit: dangerouslySetInnerHTML without DOMPurify', 'at NoteCard.jsx:41', '<div dangerouslySetInnerHTML={{ __html: note.html }} />', 'Sofia Chen', 'Maya Lin (Demo)', 5, 'Removed raw HTML injection and rendered sanitized plain text.'],
    ['DS-114', 6, 'Barcode scanner input submits form twice on Enter key', 'UI/UX Issues', 'Medium', 'P2', 'Open', 'Java', 'DuplicateScanEvent: 2x POST /api/scan', 'at ScannerModal.tsx:55', 'onKeyDown={(e) => e.key === "Enter" && submit()}', 'Sofia Chen', 'Elena Rostova', 3, ''],
    ['DS-115', 7, 'Rate limiter resets behind Nginx reverse proxy', 'Security Issues', 'High', 'P1', 'Closed', 'Go', 'RateLimitBypass: All users share 127.0.0.1 bucket', 'at rateLimitMiddleware (limit.go:19)', 'ip := r.RemoteAddr', 'Arjun Mehta', 'Maya Lin (Demo)', 6, 'Configured trusted proxy X-Forwarded-For extraction.'],
    ['DS-116', 0, 'Stale React Query cache after order cancellation', 'Frontend Errors', 'Medium', 'P2', 'Resolved', 'JavaScript', 'CacheStale: Cancelled order still shows Active', 'at useCancelOrder.js:22', 'onSuccess: () => setOpen(false)', 'Sofia Chen', 'Elena Rostova', 4, 'Added queryClient.invalidateQueries({ queryKey: ["orders"] }).'],
    ['DS-117', 1, 'Contact form throws 400 when optional phone is empty string', 'API Errors', 'Low', 'P3', 'Closed', 'TypeScript', 'ZodError: phone must be at least 7 chars', 'at contactSchema.ts:12', 'phone: z.string().min(7).optional()', 'Sofia Chen', 'Maya Lin (Demo)', 6, 'Used .or(z.literal("")) for optional phone field.'],
    ['DS-118', 2, 'Timezone offset shifts statement date range by 1 day', 'Frontend Errors', 'Medium', 'P2', 'Resolved', 'TypeScript', 'DateDriftError: 2026-11-01T00:00:00Z -> Oct 31 local', 'at DateRangePicker.tsx:64', 'date.toISOString().slice(0, 10)', 'Sofia Chen', 'Arjun Mehta', 5, 'Normalized date formatting in local calendar components.'],
    ['DS-119', 3, 'MongoDB text index fails on language: "JavaScript" field', 'Database Errors', 'High', 'P1', 'Resolved', 'JavaScript', 'MongoServerError: language override unsupported: JavaScript', 'at Bug.create (bugController.js:48)', 'schema.index({ title: "text" })', 'Marcus Vance', 'Maya Lin (Demo)', 3, 'Added { language_override: "textLanguage" } to text index.'],
    ['DS-120', 4, 'Patient lab PDF upload allows >20MB files into memory', 'Security Issues', 'High', 'P1', 'Open', 'Python', 'MemoryError: Unbounded UploadFile.read()', 'at upload_lab (lab_routes.py:39)', 'content = await file.read()', 'Marcus Vance', 'Elena Rostova', 0, ''],
    ['DS-121', 5, 'Pipeline drag-and-drop loses card order on refresh', 'Backend Errors', 'Medium', 'P2', 'In Progress', 'JavaScript', 'OrderError: Sort index collision on concurrent move', 'at reorderDeal (dealService.js:77)', 'deal.position = targetIndex;', 'Marcus Vance', 'Sofia Chen', 2, ''],
    ['DS-122', 6, 'Connection pool exhaustion under 200 concurrent batch jobs', 'Database Errors', 'High', 'P1', 'Open', 'Java', 'MongoTimeoutException: Timed out waiting for connection', 'at MongoConfig.java:42', 'maxPoolSize=10', 'Arjun Mehta', 'Marcus Vance', 1, ''],
    ['DS-123', 7, 'Scheduled post cron fires twice across 2 API replicas', 'Backend Errors', 'High', 'P1', 'Resolved', 'Go', 'DuplicateExecution: Job 9942 published twice', 'at RunScheduler (cron.go:51)', 'ticker := time.NewTicker(1 * time.Minute)', 'Arjun Mehta', 'Elena Rostova', 4, 'Added MongoDB distributed lease lock before job dispatch.'],
    ['DS-124', 0, 'Product image gallery flickers on Safari 18 WebP', 'UI/UX Issues', 'Low', 'P3', 'Open', 'JavaScript', 'RenderFlicker: Missing explicit aspect-ratio', 'at ProductGallery.jsx:34', '<img src={url} className="w-full" />', 'Sofia Chen', 'Elena Rostova', 2, ''],
    ['DS-125', 1, 'Dark mode toggle flashes light background on initial load', 'UI/UX Issues', 'Low', 'P3', 'Closed', 'TypeScript', 'FOUC: Theme applied in useEffect after first paint', 'at ThemeContext.jsx:14', 'useEffect(() => root.classList.add(theme), [])', 'Sofia Chen', 'Maya Lin (Demo)', 5, 'Set initial class in index.html before bundle hydration.'],
    ['DS-126', 2, 'Session timeout modal does not clear JWT from localStorage', 'Authentication Errors', 'High', 'P1', 'Resolved', 'TypeScript', 'AuthLeak: Expired token retried in background', 'at api.ts:31', 'if (status === 401) navigate("/login")', 'Arjun Mehta', 'Elena Rostova', 3, 'Cleared token in Axios 401 interceptor before redirect.'],
    ['DS-127', 3, 'Search regex crashes on unescaped "(" in restaurant name', 'Backend Errors', 'Medium', 'P2', 'Resolved', 'JavaScript', 'SyntaxError: Unterminated group in RegExp', 'at searchRestaurants (search.js:19)', 'new RegExp(req.query.q, "i")', 'Marcus Vance', 'Elena Rostova', 4, 'Wrapped query input with escapeRegex() helper.'],
    ['DS-128', 4, 'HIPAA audit log missing IP address behind load balancer', 'Authentication Errors', 'Medium', 'P2', 'In Progress', 'Python', 'AuditWarning: client_ip recorded as 10.0.0.4', 'at audit_middleware.py:27', 'request.client.host', 'Arjun Mehta', 'Maya Lin (Demo)', 1, ''],
    ['DS-129', 5, 'Large CSV import blocks Node event loop for 9 seconds', 'Performance Issues', 'Medium', 'P2', 'Open', 'JavaScript', 'EventLoopLag: 9120ms synchronous CSV parse', 'at importLeads (leadController.js:61)', 'const rows = parseSync(buffer.toString());', 'Marcus Vance', 'Arjun Mehta', 0, ''],
    ['DS-130', 6, 'Low-stock alert email sends HTML tags as raw text', 'API Errors', 'Low', 'P3', 'Closed', 'Java', 'ContentTypeError: text/plain used for HTML body', 'at AlertMailer.java:49', 'msg.setText(htmlTemplate);', 'Marcus Vance', 'Elena Rostova', 6, 'Switched MimeMessageHelper to html=true.'],
  ];

  const resolvedSet = new Set(['Fixed', 'Resolved', 'Verified', 'Closed']);
  const createdBugs = [];
  for (const b of bugTemplates) {
    const [
      bugCode, projIdx, title, category, severity, priority, status, language,
      errorMessage, stackTrace, codeSnippet, assignedTo, reportedBy, daysOld, resolutionNotes,
    ] = b;
    const createdAt = daysAgo(daysOld);
    const resolvedAt = resolvedSet.has(status) ? daysAgo(Math.max(0, daysOld - 1)) : null;
    const doc = await Bug.create({
      owner: primaryOwner._id,
      project: projects[projIdx]._id,
      bugCode,
      title,
      description: `${category} observed in ${projects[projIdx].name}. ${errorMessage}`,
      category,
      severity,
      priority,
      status,
      language,
      errorMessage,
      stackTrace,
      codeSnippet,
      assignedTo,
      reportedBy,
      resolutionNotes,
      resolvedAt,
      createdAt,
      updatedAt: resolvedAt || createdAt,
      isDemo: true,
    });
    createdBugs.push(doc);
  }

  // 4. Seed 15 Simulated AI Bug Analysis History Records (isDemo: true)
  const analysisRecords = [];
  for (let i = 0; i < 15; i += 1) {
    const bug = createdBugs[i];
    const doc = await AIAnalysis.create({
      owner: primaryOwner._id,
      project: bug.project,
      bug: bug._id,
      type: 'bug_analysis',
      language: bug.language,
      title: `[DEMO] ${bug.title}`,
      inputPayload: {
        errorMessage: bug.errorMessage,
        stackTrace: bug.stackTrace,
        sourceCode: bug.codeSnippet,
        demoNote: 'Simulated demo analysis record (not live Gemini output)',
      },
      result: {
        errorClassification: `${bug.category} (${bug.bugCode})`,
        errorCategory: bug.category,
        rootCause: `Demo RCA: ${bug.errorMessage}`,
        explanation: `Simulated diagnostic breakdown for ${bug.title}.`,
        severity: bug.severity,
        affectedCode: bug.codeSnippet,
        suggestedSolution: bug.resolutionNotes || 'Add defensive validation, error boundaries, and unit test coverage.',
        correctedCode: `// Demo suggested guard for ${bug.bugCode}\n${bug.codeSnippet}`,
        preventionRecommendations: ['Enforce schema validation', 'Add automated regression test'],
        confidence: 86 + (i % 10),
        isDemo: true,
      },
      confidence: 86 + (i % 10),
      severity: bug.severity,
      errorCategory: bug.category,
      isSaved: i < 5,
      isDemo: true,
      createdAt: daysAgo(i % 7),
    });
    analysisRecords.push(doc);
  }

  // Link first 4 bugs to their AIAnalysis
  await Promise.all(
    analysisRecords.slice(0, 4).map((a, idx) => Bug.findByIdAndUpdate(createdBugs[idx]._id, { aiAnalysis: a._id }))
  );

  // 5. Seed 10 Sample Code Fix Records (CodeSubmission mode: 'fix' + AIAnalysis)
  for (let i = 0; i < 10; i += 1) {
    const bug = createdBugs[i];
    const sub = await CodeSubmission.create({
      owner: primaryOwner._id,
      project: bug.project,
      mode: 'fix',
      language: bug.language,
      originalCode: bug.codeSnippet,
      errorContext: bug.errorMessage,
      correctedCode: `// Demo Safe Fix (${bug.bugCode})\ntry {\n  ${bug.codeSnippet}\n} catch (err) {\n  logger.error(err);\n}`,
      explanation: bug.resolutionNotes || `Added defensive guard for ${bug.title}.`,
      approvedByUser: i % 2 === 0,
      isDemo: true,
      createdAt: daysAgo(i % 6),
    });
    await AIAnalysis.create({
      owner: primaryOwner._id,
      project: bug.project,
      type: 'code_fix',
      language: bug.language,
      title: `[DEMO] Code Fix · ${bug.bugCode} (${bug.language})`,
      inputPayload: { code: bug.codeSnippet, submissionId: sub._id },
      result: {
        detectedLanguage: bug.language,
        correctedCode: sub.correctedCode,
        explanation: sub.explanation,
        changesSummary: ['Defensive null/error guard', 'Preserved original behavior'],
        confidence: 90,
        isDemo: true,
      },
      confidence: 90,
      severity: 'Info',
      errorCategory: 'Code Fix',
      isDemo: true,
      createdAt: daysAgo(i % 6),
    });
  }

  // 6. Seed 10 Sample Code Review Records (CodeSubmission mode: 'review' + AIAnalysis)
  for (let i = 0; i < 10; i += 1) {
    const proj = projects[i % projects.length];
    const qualityScore = 76 + ((i * 3) % 21);
    const readabilityScore = 80 + ((i * 2) % 18);
    const performanceScore = 72 + ((i * 5) % 24);
    const securityScore = 78 + ((i * 4) % 20);
    const findings = [
      {
        category: 'Security',
        severity: i % 3 === 0 ? 'High' : 'Medium',
        title: `Input validation check in ${proj.name}`,
        description: 'Ensure request payload fields are validated before database queries.',
        suggestion: 'Enforce strict Zod or Pydantic schema parsing at route boundary.',
        lineHint: 'Controller Line 24',
      },
    ];
    await CodeSubmission.create({
      owner: primaryOwner._id,
      project: proj._id,
      mode: 'review',
      language: proj.language,
      originalCode: `// ${proj.name} module snippet #${i + 1}`,
      explanation: `Demo code review for ${proj.name}: Quality ${qualityScore}/100, Security ${securityScore}/100.`,
      qualityScore,
      readabilityScore,
      performanceScore,
      securityScore,
      findings,
      isDemo: true,
      createdAt: daysAgo(9 - (i % 9)),
    });
    await AIAnalysis.create({
      owner: primaryOwner._id,
      project: proj._id,
      type: 'code_review',
      language: proj.language,
      title: `[DEMO] Code Review · ${proj.name} (${qualityScore}/100)`,
      inputPayload: { project: proj.name },
      result: {
        qualityScore,
        readabilityScore,
        performanceScore,
        securityScore,
        summary: `Simulated quality review for ${proj.name}.`,
        findings,
        isDemo: true,
      },
      confidence: 90,
      severity: findings[0].severity,
      errorCategory: 'Code Quality',
      isDemo: true,
      createdAt: daysAgo(9 - (i % 9)),
    });
  }

  // 7. Seed 20 Test Cases across 5 TestCase Suites (Passed, Failed, Pending)
  const testTypes = ['positive', 'negative', 'boundary', 'edge'];
  const testStatuses = ['Passed', 'Passed', 'Passed', 'Failed', 'Pending'];
  for (let s = 0; s < 5; s += 1) {
    const proj = projects[s];
    const cases = [];
    for (let c = 0; c < 4; c += 1) {
      const idx = s * 4 + c + 1;
      const status = testStatuses[(idx - 1) % testStatuses.length];
      cases.push({
        testId: `TC-${100 + idx}`,
        category: testTypes[c % 4],
        title: `Verify ${proj.name} case #${idx}`,
        description: `Automated ${testTypes[c % 4]} verification for ${proj.language} service.`,
        input: `{ "requestId": "req_${idx}", "valid": ${c !== 1} }`,
        expectedOutput: c === 1 ? '400 VALIDATION_ERROR' : '200 OK',
        actualResult: status === 'Passed' ? (c === 1 ? '400 VALIDATION_ERROR' : '200 OK') : status === 'Failed' ? '500 Unhandled Error' : 'Awaiting runner',
        status,
        testCode: `expect(handler(req_${idx}).status).toBe(${c === 1 ? 400 : 200});`,
      });
    }
    await TestCase.create({
      owner: primaryOwner._id,
      project: proj._id,
      bug: createdBugs[s]._id,
      language: proj.language,
      framework: proj.language === 'Python' ? 'PyTest' : 'Vitest',
      sourceCode: createdBugs[s].codeSnippet || '// Service under test',
      unitTestSuiteCode: cases.map((tc) => tc.testCode).join('\n'),
      cases,
      isDemo: true,
      createdAt: daysAgo(s),
    });
  }

  // 8. Seed 20 ActivityLog Records + Notifications + Sample Chat
  const activitySpecs = [
    ['project_created', 'project', 'Created project "E-Commerce Platform" (JavaScript)'],
    ['project_created', 'project', 'Created project "Banking Dashboard" (TypeScript)'],
    ['bug_created', 'bug', 'Elena Rostova reported Critical bug DS-101 in E-Commerce Platform'],
    ['bug_created', 'bug', 'Elena Rostova reported Critical bug DS-102 in Banking Dashboard'],
    ['ai_bug_analysis', 'ai_analysis', 'Demo AI Bug Analysis completed for DS-101 (94% confidence)'],
    ['ai_code_fix', 'code_submission', 'Demo Code Fix suggested for DS-101 (Optional chaining guard)'],
    ['bug_updated', 'bug', 'Arjun Mehta moved DS-102 to In Progress'],
    ['bug_updated', 'bug', 'Marcus Vance resolved DS-106 (N+1 MongoDB query fixed)'],
    ['ai_code_review', 'code_submission', 'Demo Code Review completed for Banking Dashboard (Score 85/100)'],
    ['ai_test_generation', 'test_case', 'Generated 4 test cases (TC-101..TC-104) for E-Commerce Platform'],
    ['bug_updated', 'bug', 'Arjun Mehta resolved DS-107 (OAuth token refresh mutex)'],
    ['bug_updated', 'bug', 'Sofia Chen resolved DS-108 (Responsive 360px layout fix)'],
    ['bug_created', 'bug', 'Maya Lin reported Critical bug DS-103 in Hospital Management API'],
    ['ai_bug_analysis', 'ai_analysis', 'Demo AI Bug Analysis completed for DS-103 (Security Issues)'],
    ['bug_updated', 'bug', 'Sofia Chen resolved DS-113 (Removed raw HTML XSS vector)'],
    ['ai_code_review', 'code_submission', 'Demo Code Review completed for Hospital Management API'],
    ['ai_test_generation', 'test_case', 'Generated 4 test cases (TC-117..TC-120) for Hospital Management API'],
    ['bug_updated', 'bug', 'Marcus Vance resolved DS-119 (MongoDB text index language_override)'],
    ['bug_updated', 'bug', 'Arjun Mehta resolved DS-123 (Distributed cron lease lock)'],
    ['bug_updated', 'bug', 'Marcus Vance closed DS-130 (HTML alert mailer)'],
  ];

  await ActivityLog.create(
    activitySpecs.map(([action, entityType, summary], idx) => ({
      owner: primaryOwner._id,
      action,
      entityType,
      summary,
      isDemo: true,
      createdAt: daysAgo(idx % 7),
    }))
  );

  await Notification.create([
    {
      owner: primaryOwner._id,
      title: 'Critical Defect Logged (DS-101)',
      message: '"Webhook crashes on guest checkout events" requires immediate review in E-Commerce Platform.',
      level: 'critical',
      link: '/app/bugs',
    },
    {
      owner: primaryOwner._id,
      title: 'Critical Security Issue (DS-103)',
      message: 'Hospital Management API flagged for stale JWT role validation.',
      level: 'warning',
      link: '/app/bugs',
    },
  ]);

  const conv = await ChatConversation.create({
    owner: primaryOwner._id,
    project: projects[0]._id,
    bug: createdBugs[0]._id,
    title: '[DEMO] Stripe Webhook Null Customer Debugging',
    lastMessageAt: daysAgo(1),
  });

  await ChatMessage.create([
    {
      conversation: conv._id,
      owner: primaryOwner._id,
      role: 'user',
      content: 'Why does event.data.object.customer.id throw a TypeError on invoice.payment_failed?',
    },
    {
      conversation: conv._id,
      owner: primaryOwner._id,
      role: 'assistant',
      content:
        'Demo Note: In guest checkout flows, Stripe can emit `customer: null`. Use optional chaining (`event?.data?.object?.customer?.id ?? null`) and validate the payload with Zod before dereferencing.',
    },
  ]);

  console.log(
    `[Seed] Demo data ready: ${projects.length} projects, ${createdBugs.length} bugs, ${analysisRecords.length} bug analyses, 10 code fixes, 10 code reviews, 20 test cases, ${activitySpecs.length} activity logs.`
  );

  if (manageConnection) {
    await disconnectDatabase();
  }
  return { alreadySeeded: false, projects: projects.length, bugs: createdBugs.length };
}

const isDirectRun = process.argv[1] && process.argv[1].endsWith('seedDemoData.js');
if (isDirectRun) {
  seedDemoData().catch((err) => {
    console.error('[Seed] Failed:', err);
    process.exit(1);
  });
}
