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

export async function seedDemoData({ manageConnection = true } = {}) {
  if (manageConnection) {
    await connectDatabase();
  }

  const demoEmail = 'demo@defectshield.dev';
  let user = await User.findOne({ email: demoEmail });
  if (!user) {
    const passwordHash = await User.hashPassword('DemoShield123!');
    user = await User.create({
      name: 'Maya Lin (Demo)',
      email: demoEmail,
      passwordHash,
      isEmailVerified: true,
    });
  }

  const existingProjects = await Project.countDocuments({ owner: user._id });
  if (existingProjects > 0) {
    console.log('[Seed] Demo data already exists for', demoEmail);
    if (manageConnection) await disconnectDatabase();
    return;
  }

  const [apiProject, webProject, pyProject, goProject, javaProject] = await Project.create([
    {
      owner: user._id,
      name: 'Checkout Billing API',
      description: 'Node.js & Express payment webhook processor and invoice generator',
      language: 'JavaScript',
      repositoryUrl: 'https://github.com/example/checkout-api',
    },
    {
      owner: user._id,
      name: 'Customer Portal SPA',
      description: 'React + TanStack Query self-service billing and subscription portal',
      language: 'TypeScript',
      repositoryUrl: 'https://github.com/example/customer-portal',
    },
    {
      owner: user._id,
      name: 'ETL Telemetry Worker',
      description: 'Python asyncio event ingestion and warehouse batch pipeline',
      language: 'Python',
      repositoryUrl: 'https://github.com/example/etl-worker',
    },
    {
      owner: user._id,
      name: 'Edge Auth Gateway',
      description: 'Go JWT verification reverse proxy and rate-limiting service',
      language: 'Go',
      repositoryUrl: 'https://github.com/example/edge-gateway',
    },
    {
      owner: user._id,
      name: 'Inventory Ledger Service',
      description: 'Spring Boot stock reservation and order reconciliation engine',
      language: 'Java',
      status: 'active',
    },
  ]);

  const now = Date.now();
  const daysAgo = (n) => new Date(now - n * 24 * 60 * 60 * 1000);

  const [bugAnalysis, fixAnalysis, reviewAnalysis, testAnalysis, screenshotAnalysis] =
    await AIAnalysis.create([
      {
        owner: user._id,
        project: apiProject._id,
        type: 'bug_analysis',
        language: 'JavaScript',
        title: 'TypeError: Cannot read properties of undefined (reading id)',
        inputPayload: {
          errorMessage: "TypeError: Cannot read properties of undefined (reading 'id')",
          stackTrace: 'at processWebhook (webhookController.js:42:18)',
          sourceCode: 'const customerId = event.data.object.customer.id;',
        },
        result: {
          errorClassification: 'Null / Undefined Property Dereference',
          errorCategory: 'Runtime TypeError',
          rootCause: 'Stripe invoice.payment_failed events omit the nested customer object for guest checkouts.',
          explanation: 'Accessing .id directly on an optional nested object throws a TypeError and crashes the webhook handler.',
          severity: 'Critical',
          affectedCode: 'const customerId = event.data.object.customer.id;',
          suggestedSolution: 'Use optional chaining and validate payload shape before dereferencing.',
          correctedCode:
            'const customerId = event?.data?.object?.customer?.id ?? null;\nif (!customerId) return res.status(200).json({ ignored: true });',
          preventionRecommendations: [
            'Validate webhook payloads with Zod',
            'Add unit tests for guest checkout events',
          ],
          confidence: 94,
        },
        confidence: 94,
        severity: 'Critical',
        errorCategory: 'Runtime TypeError',
        isSaved: true,
        createdAt: daysAgo(1),
      },
      {
        owner: user._id,
        project: pyProject._id,
        type: 'code_fix',
        language: 'Python',
        title: 'Code Fix (Python) — Asyncio Redis Retry Guard',
        inputPayload: {
          code: 'async def fetch_job(redis):\n    return await redis.blpop("jobs")',
          errorContext: 'Worker hangs indefinitely on dropped Redis socket',
        },
        result: {
          detectedLanguage: 'Python',
          correctedCode:
            'import asyncio\n\nasync def fetch_job(redis, timeout=5):\n    return await asyncio.wait_for(redis.blpop("jobs", timeout=timeout), timeout=timeout + 2)',
          explanation: 'Added explicit socket and asyncio timeout bounds so dead connections fail fast and trigger reconnect.',
          changesSummary: ['Bounded BLPOP timeout', 'Wrapped coroutine in asyncio.wait_for'],
          confidence: 91,
        },
        confidence: 91,
        severity: 'High',
        errorCategory: 'Concurrency & Timeout',
        isSaved: true,
        createdAt: daysAgo(2),
      },
      {
        owner: user._id,
        project: goProject._id,
        type: 'code_review',
        language: 'Go',
        title: 'Code Review (Go · Score 79/100)',
        inputPayload: { code: 'func ParseToken(raw string) (*Claims, error) { ... }' },
        result: {
          qualityScore: 79,
          summary: 'JWT parsing is clean, but algorithm pinning and clock-skew tolerance should be enforced.',
          findings: [
            {
              category: 'Security',
              severity: 'High',
              title: 'Missing JWT signing method assertion',
              description: 'Verify token.Method is HMAC/RSA expected algorithm inside Keyfunc.',
              suggestion: 'Reject unexpected signing algorithms before returning verification key.',
              lineHint: 'ParseToken',
            },
          ],
        },
        confidence: 90,
        severity: 'High',
        errorCategory: 'Security Hotspot',
        isSaved: false,
        createdAt: daysAgo(3),
      },
      {
        owner: user._id,
        project: webProject._id,
        type: 'test_generation',
        language: 'TypeScript',
        title: 'Test Suite (Vitest · 4 cases)',
        inputPayload: { code: 'export function calculateDiscount(total: number, pct: number) { ... }' },
        result: {
          unitTestSuiteCode:
            "import { describe, it, expect } from 'vitest';\nimport { calculateDiscount } from './pricing';\n\ndescribe('calculateDiscount', () => {\n  it('applies valid percentage', () => expect(calculateDiscount(100, 20)).toBe(80));\n  it('clamps negative totals', () => expect(() => calculateDiscount(-10, 10)).toThrow());\n});",
          cases: [
            {
              category: 'positive',
              title: 'Applies standard discount',
              description: '20% off 100 returns 80',
              input: '100, 20',
              expectedOutput: '80',
              testCode: 'expect(calculateDiscount(100, 20)).toBe(80);',
            },
            {
              category: 'boundary',
              title: 'Zero percent discount',
              description: '0% returns original total',
              input: '100, 0',
              expectedOutput: '100',
              testCode: 'expect(calculateDiscount(100, 0)).toBe(100);',
            },
          ],
        },
        confidence: 89,
        severity: 'Info',
        errorCategory: 'Test Generation',
        isSaved: false,
        createdAt: daysAgo(4),
      },
      {
        owner: user._id,
        project: javaProject._id,
        type: 'screenshot_analysis',
        language: 'Java',
        title: 'Screenshot: OptimisticLockingFailureException on Stock Update',
        inputPayload: { fileName: 'spring-stacktrace.png', mimeType: 'image/png' },
        result: {
          extractedError: 'org.springframework.orm.ObjectOptimisticLockingFailureException: Row was updated or deleted by another transaction',
          detectedEnvironment: 'Spring Boot / Hibernate',
          severity: 'High',
          explanation: 'Concurrent checkout requests attempted to decrement the same SKU row version simultaneously.',
          rootCause: 'Missing @Retryable backoff around optimistic-locked inventory entity save.',
          suggestedSolution: 'Add @Retryable(retryFor = ObjectOptimisticLockingFailureException.class, maxAttempts = 3) on reserveStock().',
          preventionTips: ['Use atomic SQL decrement or bounded retry for hot SKUs'],
        },
        confidence: 87,
        severity: 'High',
        errorCategory: 'Concurrency & Locking',
        isSaved: true,
        createdAt: daysAgo(5),
      },
    ]);

  await Bug.create([
    {
      owner: user._id,
      project: apiProject._id,
      title: 'Webhook crashes on guest checkout events',
      description: 'Unhandled TypeError when customer field is null in Stripe payload.',
      errorMessage: "TypeError: Cannot read properties of undefined (reading 'id')",
      stackTrace: 'at processWebhook (webhookController.js:42:18)\nat Layer.handle [as handle_request]',
      codeSnippet: 'const customerId = event.data.object.customer.id;',
      language: 'JavaScript',
      severity: 'Critical',
      status: 'Open',
      aiAnalysis: bugAnalysis._id,
      createdAt: daysAgo(0),
    },
    {
      owner: user._id,
      project: goProject._id,
      title: 'JWT middleware accepts alg=none in malformed header',
      description: 'Keyfunc must enforce HMAC/EdDSA algorithm check before returning key.',
      errorMessage: 'Security: unpinned JWT signing algorithm',
      language: 'Go',
      severity: 'Critical',
      status: 'In Progress',
      aiAnalysis: reviewAnalysis._id,
      createdAt: daysAgo(1),
    },
    {
      owner: user._id,
      project: pyProject._id,
      title: 'Asyncio task silently hangs on dead Redis socket',
      description: 'Worker blocks indefinitely on BLPOP without socket timeout or retry backoff.',
      errorMessage: 'TimeoutError: Redis connection lost during BLPOP',
      language: 'Python',
      severity: 'High',
      status: 'In Progress',
      createdAt: daysAgo(2),
    },
    {
      owner: user._id,
      project: javaProject._id,
      title: 'OptimisticLockingFailureException during flash sale',
      description: 'Concurrent inventory reservations collide on version column.',
      errorMessage: 'ObjectOptimisticLockingFailureException: Row was updated by another transaction',
      language: 'Java',
      severity: 'High',
      status: 'Open',
      aiAnalysis: screenshotAnalysis._id,
      createdAt: daysAgo(2),
    },
    {
      owner: user._id,
      project: apiProject._id,
      title: 'Rate limiter resets behind reverse proxy',
      description: 'Missing trust proxy configuration caused shared IP bucket.',
      language: 'JavaScript',
      severity: 'High',
      status: 'Fixed',
      resolvedAt: daysAgo(1),
      createdAt: daysAgo(3),
    },
    {
      owner: user._id,
      project: webProject._id,
      title: 'Stale query cache after invoice status mutation',
      description: 'Dashboard badge did not refresh until page reload.',
      language: 'TypeScript',
      severity: 'Medium',
      status: 'Verified',
      resolvedAt: daysAgo(2),
      createdAt: daysAgo(4),
    },
    {
      owner: user._id,
      project: webProject._id,
      title: 'Date picker timezone offset shifts billing cycle by 1 day',
      description: 'UTC midnight conversion shifts local date backward in negative offsets.',
      language: 'TypeScript',
      severity: 'Medium',
      status: 'Fixed',
      resolvedAt: daysAgo(3),
      createdAt: daysAgo(5),
    },
    {
      owner: user._id,
      project: pyProject._id,
      title: 'CSV export drops leading zeros in postal codes',
      description: 'Pandas inferred numeric dtype for zip_code column.',
      language: 'Python',
      severity: 'Low',
      status: 'Closed',
      resolvedAt: daysAgo(4),
      createdAt: daysAgo(6),
    },
    {
      owner: user._id,
      project: goProject._id,
      title: 'Graceful shutdown waits 30s on idle keep-alive sockets',
      description: 'Set IdleTimeout and Shutdown context deadline to 10s.',
      language: 'Go',
      severity: 'Low',
      status: 'Verified',
      resolvedAt: daysAgo(2),
      createdAt: daysAgo(5),
    },
  ]);

  await CodeSubmission.create([
    {
      owner: user._id,
      project: pyProject._id,
      mode: 'fix',
      language: 'Python',
      originalCode: 'async def fetch_job(redis):\n    return await redis.blpop("jobs")',
      errorContext: 'Worker hangs on dead Redis socket',
      correctedCode:
        'import asyncio\n\nasync def fetch_job(redis, timeout=5):\n    return await asyncio.wait_for(redis.blpop("jobs", timeout=timeout), timeout=timeout + 2)',
      explanation: 'Added bounded BLPOP and asyncio.wait_for timeout.',
      approvedByUser: true,
    },
    {
      owner: user._id,
      project: goProject._id,
      mode: 'review',
      language: 'Go',
      originalCode: 'func ParseToken(raw string) (*Claims, error) { ... }',
      explanation: 'Algorithm pinning recommended.',
      qualityScore: 79,
      findings: reviewAnalysis.result.findings,
    },
  ]);

  await TestCase.create({
    owner: user._id,
    project: webProject._id,
    language: 'TypeScript',
    framework: 'Vitest',
    sourceCode: 'export function calculateDiscount(total: number, pct: number) { return total * (1 - pct / 100); }',
    unitTestSuiteCode: testAnalysis.result.unitTestSuiteCode,
    cases: testAnalysis.result.cases,
  });

  const conv = await ChatConversation.create({
    owner: user._id,
    project: apiProject._id,
    title: 'Stripe Webhook Null Customer Debugging',
    lastMessageAt: daysAgo(1),
  });

  await ChatMessage.create([
    {
      conversation: conv._id,
      owner: user._id,
      role: 'user',
      content: 'Why does event.data.object.customer.id throw a TypeError on invoice.payment_failed?',
    },
    {
      conversation: conv._id,
      owner: user._id,
      role: 'assistant',
      content:
        'In guest or one-time checkout flows, Stripe can emit `customer: null` or omit the expanded object. Use optional chaining (`event?.data?.object?.customer?.id ?? null`) and validate the webhook payload with Zod before processing.',
    },
  ]);

  await ActivityLog.create([
    {
      owner: user._id,
      action: 'ai_bug_analysis',
      entityType: 'ai_analysis',
      entityId: bugAnalysis._id,
      summary: 'Analyzed webhook TypeError (Critical · Runtime TypeError)',
    },
    {
      owner: user._id,
      action: 'ai_code_fix',
      entityType: 'code_submission',
      entityId: fixAnalysis._id,
      summary: 'Generated Python asyncio timeout fix (Confidence 91%)',
    },
    {
      owner: user._id,
      action: 'ai_code_review',
      entityType: 'code_submission',
      entityId: reviewAnalysis._id,
      summary: 'Reviewed Edge Auth Gateway Go JWT parser (Score 79/100)',
    },
    {
      owner: user._id,
      action: 'bug_created',
      entityType: 'bug',
      summary: 'Reported Critical bug "Webhook crashes on guest checkout events"',
    },
    {
      owner: user._id,
      action: 'bug_updated',
      entityType: 'bug',
      summary: 'Marked "Rate limiter resets behind reverse proxy" as Fixed',
    },
  ]);

  await Notification.create([
    {
      owner: user._id,
      title: 'Critical Defect Logged',
      message: '"Webhook crashes on guest checkout events" requires attention in Checkout Billing API.',
      level: 'critical',
      link: '/app/bugs',
    },
    {
      owner: user._id,
      title: 'Security Finding Flagged',
      message: 'AI Code Reviewer flagged missing JWT algorithm pinning in Edge Auth Gateway.',
      level: 'warning',
      link: '/app/history',
    },
  ]);

  console.log('[Seed] Seeded rich demo dataset for:', demoEmail, '/ DemoShield123!');
  if (manageConnection) {
    await disconnectDatabase();
  }
}

const isDirectRun = process.argv[1] && process.argv[1].endsWith('seed.js');
if (isDirectRun) {
  seedDemoData().catch((err) => {
    console.error('[Seed] Failed:', err);
    process.exit(1);
  });
}
