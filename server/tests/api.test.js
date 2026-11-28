import { describe, it, expect, beforeAll, afterAll, vi } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_jwt_secret_for_defect_shield_vitest';

vi.mock('../services/ai/bugAnalyzerService.js', () => ({
  analyzeBugWithAI: vi.fn(async () => ({
    errorClassification: 'NullPointer / TypeError',
    errorCategory: 'Runtime TypeError',
    rootCause: 'Attempted to access property on undefined object.',
    explanation: 'The user object was not checked before reading .email.',
    severity: 'High',
    affectedCode: 'const email = user.email;',
    suggestedSolution: 'Use optional chaining and return early if user is missing.',
    correctedCode: 'const email = user?.email ?? null;',
    preventionRecommendations: ['Add null checks', 'Validate inputs with Zod'],
    confidence: 92,
  })),
}));

vi.mock('../services/ai/codeFixService.js', () => ({
  generateCodeFixWithAI: vi.fn(async () => ({
    detectedLanguage: 'JavaScript',
    correctedCode: 'function safeAdd(a = 0, b = 0) { return Number(a) + Number(b); }',
    explanation: 'Added default parameters and explicit numeric coercion.',
    changesSummary: ['Default parameters', 'Numeric coercion'],
    confidence: 90,
  })),
}));

vi.mock('../services/ai/codeReviewService.js', () => ({
  reviewCodeWithAI: vi.fn(async () => ({
    qualityScore: 84,
    summary: 'Code is readable but lacks input validation.',
    findings: [
      {
        category: 'Security',
        severity: 'Medium',
        title: 'Missing input check',
        description: 'Input is used without sanitization.',
        suggestion: 'Validate input with Zod.',
        lineHint: 'Line 1',
      },
    ],
  })),
}));

vi.mock('../services/ai/testCaseService.js', () => ({
  generateTestCasesWithAI: vi.fn(async () => ({
    unitTestSuiteCode: "test('adds numbers', () => expect(add(1, 2)).toBe(3));",
    cases: [
      {
        category: 'positive',
        title: 'Adds two positive integers',
        description: 'Verifies standard addition.',
        input: '1, 2',
        expectedOutput: '3',
        testCode: "expect(add(1, 2)).toBe(3);",
      },
    ],
  })),
}));

vi.mock('../services/ai/screenshotAnalysisService.js', () => ({
  analyzeScreenshotWithAI: vi.fn(async () => ({
    extractedError: 'UnhandledPromiseRejectionWarning: TypeError: fetch failed',
    detectedEnvironment: 'Node.js',
    severity: 'High',
    explanation: 'Network request failed without catch handler.',
    rootCause: 'Missing try/catch around async fetch.',
    suggestedSolution: 'Wrap fetch call in try/catch.',
    preventionTips: ['Handle async rejections'],
  })),
}));

const { default: app } = await import('../app.js');

let mongod;
let userAToken;
let userBToken;
let projectAId;
let bugAId;

describe('Defect Shield API — Integration & Security Suite', () => {
  beforeAll(async () => {
    mongod = await MongoMemoryServer.create();
    await mongoose.connect(mongod.getUri());
  }, 60000);

  afterAll(async () => {
    await mongoose.disconnect();
    if (mongod) await mongod.stop();
  });

  it('GET /api/v1/health returns healthy status', async () => {
    const res = await request(app).get('/api/v1/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.status).toBe('healthy');
  });

  it('registers two users and enforces JWT authentication', async () => {
    const unauth = await request(app).get('/api/v1/projects');
    expect(unauth.status).toBe(401);

    const regA = await request(app).post('/api/v1/auth/register').send({
      name: 'Alice Dev',
      email: 'alice@example.com',
      password: 'Password123',
    });
    expect(regA.status).toBe(201);
    expect(regA.body.data.token).toBeTruthy();
    expect(regA.body.data.user.passwordHash).toBeUndefined();
    userAToken = regA.body.data.token;

    const regB = await request(app).post('/api/v1/auth/register').send({
      name: 'Bob Dev',
      email: 'bob@example.com',
      password: 'Password123',
    });
    expect(regB.status).toBe(201);
    userBToken = regB.body.data.token;
  });

  it('creates a project and enforces strict cross-user ownership', async () => {
    const createRes = await request(app)
      .post('/api/v1/projects')
      .set('Authorization', `Bearer ${userAToken}`)
      .send({
        name: 'Core API',
        description: 'Express microservice',
        language: 'JavaScript',
      });

    expect(createRes.status).toBe(201);
    projectAId = createRes.body.data._id;

    // User B must NOT be able to view or delete User A's project
    const crossRead = await request(app)
      .get(`/api/v1/projects/${projectAId}`)
      .set('Authorization', `Bearer ${userBToken}`);
    expect(crossRead.status).toBe(404);

    const crossDelete = await request(app)
      .delete(`/api/v1/projects/${projectAId}`)
      .set('Authorization', `Bearer ${userBToken}`);
    expect(crossDelete.status).toBe(404);
  });

  it('creates, updates, and filters bugs with real analytics aggregation', async () => {
    const bugRes = await request(app)
      .post('/api/v1/bugs')
      .set('Authorization', `Bearer ${userAToken}`)
      .send({
        project: projectAId,
        title: 'Null pointer in auth middleware',
        errorMessage: 'Cannot read property id of undefined',
        severity: 'Critical',
        status: 'Open',
      });

    expect(bugRes.status).toBe(201);
    bugAId = bugRes.body.data._id;

    const patchRes = await request(app)
      .patch(`/api/v1/bugs/${bugAId}`)
      .set('Authorization', `Bearer ${userAToken}`)
      .send({ status: 'Fixed' });
    expect(patchRes.status).toBe(200);
    expect(patchRes.body.data.status).toBe('Fixed');
    expect(patchRes.body.data.resolvedAt).toBeTruthy();

    const overview = await request(app)
      .get('/api/v1/analytics/overview')
      .set('Authorization', `Bearer ${userAToken}`);
    expect(overview.status).toBe(200);
    expect(overview.body.data.kpis.totalProjects).toBe(1);
    expect(overview.body.data.kpis.totalBugs).toBe(1);
    expect(overview.body.data.kpis.resolvedBugs).toBe(1);
    expect(overview.body.data.kpis.resolutionRate).toBe(100);
  });

  it('validates AI endpoints, persists history, and rejects invalid file uploads', async () => {
    const analyzeRes = await request(app)
      .post('/api/v1/ai/analyze')
      .set('Authorization', `Bearer ${userAToken}`)
      .send({
        projectId: projectAId,
        language: 'JavaScript',
        errorTitle: 'TypeError in user lookup',
        errorMessage: "Cannot read properties of undefined (reading 'email')",
        sourceCode: 'const email = user.email;',
      });

    expect(analyzeRes.status).toBe(201);
    expect(analyzeRes.body.data.result.severity).toBe('High');

    const fixRes = await request(app)
      .post('/api/v1/ai/fix')
      .set('Authorization', `Bearer ${userAToken}`)
      .send({ language: 'JavaScript', code: 'function add(a, b) { return a + b; }' });
    expect(fixRes.status).toBe(201);
    expect(fixRes.body.data.submission.approvedByUser).toBe(false);

    const reviewRes = await request(app)
      .post('/api/v1/ai/review')
      .set('Authorization', `Bearer ${userAToken}`)
      .send({ language: 'JavaScript', code: 'function add(a, b) { return a + b; }' });
    expect(reviewRes.status).toBe(201);
    expect(reviewRes.body.data.result.qualityScore).toBe(84);

    const testRes = await request(app)
      .post('/api/v1/ai/test-cases')
      .set('Authorization', `Bearer ${userAToken}`)
      .send({ language: 'JavaScript', framework: 'Vitest', code: 'function add(a, b) { return a + b; }' });
    expect(testRes.status).toBe(201);
    expect(testRes.body.data.result.cases.length).toBeGreaterThan(0);

    // Reject non-image file upload
    const badUpload = await request(app)
      .post('/api/v1/ai/screenshot')
      .set('Authorization', `Bearer ${userAToken}`)
      .attach('screenshot', Buffer.from('not-an-image'), { filename: 'evil.exe', contentType: 'application/x-msdownload' });
    expect(badUpload.status).toBe(400);

    // Accept valid PNG upload
    const goodUpload = await request(app)
      .post('/api/v1/ai/screenshot')
      .set('Authorization', `Bearer ${userAToken}`)
      .attach('screenshot', Buffer.from('fake-png-bytes'), { filename: 'error.png', contentType: 'image/png' });
    expect(goodUpload.status).toBe(201);

    const historyRes = await request(app)
      .get('/api/v1/history')
      .set('Authorization', `Bearer ${userAToken}`);
    expect(historyRes.status).toBe(200);
    expect(historyRes.body.data.length).toBe(5);
  });

  it('strips NoSQL injection operators from request payloads', async () => {
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({
        email: { $gt: '' },
        password: 'Password123',
      });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });
});
