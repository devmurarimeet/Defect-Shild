import Project from '../models/Project.js';
import Bug from '../models/Bug.js';
import AIAnalysis from '../models/AIAnalysis.js';
import CodeSubmission from '../models/CodeSubmission.js';
import TestCase from '../models/TestCase.js';
import ChatConversation from '../models/ChatConversation.js';
import ChatMessage from '../models/ChatMessage.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { logActivity } from '../utils/audit.js';
import { analyzeBugWithAI } from '../services/ai/bugAnalyzerService.js';
import { generateCodeFixWithAI } from '../services/ai/codeFixService.js';
import { reviewCodeWithAI } from '../services/ai/codeReviewService.js';
import { generateTestCasesWithAI } from '../services/ai/testCaseService.js';
import { analyzeScreenshotWithAI } from '../services/ai/screenshotAnalysisService.js';
import { generateDeveloperChatReply } from '../services/ai/developerChatService.js';

async function verifyOptionalProject(projectId, ownerId) {
  if (!projectId) return null;
  const project = await Project.findOne({ _id: projectId, owner: ownerId });
  if (!project) {
    throw new AppError('Referenced project not found or access denied.', 404, 'PROJECT_NOT_FOUND');
  }
  return project;
}

export const analyzeBug = asyncHandler(async (req, res) => {
  const project = await verifyOptionalProject(req.body.projectId, req.user._id);
  const result = await analyzeBugWithAI(req.body);

  const analysis = await AIAnalysis.create({
    owner: req.user._id,
    project: project?._id || null,
    type: 'bug_analysis',
    language: req.body.language,
    title: req.body.errorTitle,
    inputPayload: {
      errorMessage: req.body.errorMessage,
      stackTrace: req.body.stackTrace,
      sourceCode: req.body.sourceCode,
      expectedBehavior: req.body.expectedBehavior,
      actualBehavior: req.body.actualBehavior,
    },
    result,
    confidence: result.confidence,
    severity: result.severity,
    errorCategory: result.errorCategory,
  });

  await logActivity({
    owner: req.user._id,
    action: 'ai_bug_analysis',
    entityType: 'ai_analysis',
    entityId: analysis._id,
    summary: `Analyzed "${req.body.errorTitle}" (${result.severity} · ${result.errorCategory})`,
  });

  res.status(201).json({
    success: true,
    data: analysis,
  });
});

export const fixCode = asyncHandler(async (req, res) => {
  const project = await verifyOptionalProject(req.body.projectId, req.user._id);
  const result = await generateCodeFixWithAI(req.body);

  const [submission, analysis] = await Promise.all([
    CodeSubmission.create({
      owner: req.user._id,
      project: project?._id || null,
      mode: 'fix',
      language: result.detectedLanguage || req.body.language,
      originalCode: req.body.code,
      errorContext: req.body.errorContext,
      correctedCode: result.correctedCode,
      explanation: result.explanation,
      approvedByUser: false,
    }),
    AIAnalysis.create({
      owner: req.user._id,
      project: project?._id || null,
      type: 'code_fix',
      language: result.detectedLanguage || req.body.language,
      title: `Code Fix (${result.detectedLanguage || req.body.language})`,
      inputPayload: { code: req.body.code, errorContext: req.body.errorContext },
      result,
      confidence: result.confidence,
      severity: 'Info',
      errorCategory: 'Code Fix',
    }),
  ]);

  await logActivity({
    owner: req.user._id,
    action: 'ai_code_fix',
    entityType: 'code_submission',
    entityId: submission._id,
    summary: `Generated code fix suggestion (${submission.language})`,
  });

  res.status(201).json({
    success: true,
    data: { submission, analysis, result },
  });
});

export const approveCodeFix = asyncHandler(async (req, res) => {
  const submission = await CodeSubmission.findOneAndUpdate(
    { _id: req.params.id, owner: req.user._id, mode: 'fix' },
    { $set: { approvedByUser: true } },
    { new: true }
  );

  if (!submission) {
    throw new AppError('Code submission not found or access denied.', 404, 'SUBMISSION_NOT_FOUND');
  }

  res.json({ success: true, data: submission });
});

export const reviewCode = asyncHandler(async (req, res) => {
  const project = await verifyOptionalProject(req.body.projectId, req.user._id);
  const result = await reviewCodeWithAI(req.body);

  const [submission, analysis] = await Promise.all([
    CodeSubmission.create({
      owner: req.user._id,
      project: project?._id || null,
      mode: 'review',
      language: req.body.language,
      originalCode: req.body.code,
      explanation: result.summary,
      qualityScore: result.qualityScore,
      findings: result.findings,
    }),
    AIAnalysis.create({
      owner: req.user._id,
      project: project?._id || null,
      type: 'code_review',
      language: req.body.language,
      title: `Code Review (${req.body.language} · Score ${result.qualityScore}/100)`,
      inputPayload: { code: req.body.code },
      result,
      confidence: 90,
      severity: result.findings.some((f) => f.severity === 'Critical') ? 'Critical' : 'Medium',
      errorCategory: 'Code Quality',
    }),
  ]);

  await logActivity({
    owner: req.user._id,
    action: 'ai_code_review',
    entityType: 'code_submission',
    entityId: submission._id,
    summary: `Reviewed ${req.body.language} code (Score: ${result.qualityScore}/100)`,
  });

  res.status(201).json({
    success: true,
    data: { submission, analysis, result },
  });
});

export const generateTestCases = asyncHandler(async (req, res) => {
  const project = await verifyOptionalProject(req.body.projectId, req.user._id);
  let bug = null;
  if (req.body.bugId) {
    bug = await Bug.findOne({ _id: req.body.bugId, owner: req.user._id });
    if (!bug) throw new AppError('Referenced bug not found or access denied.', 404, 'BUG_NOT_FOUND');
  }

  const result = await generateTestCasesWithAI(req.body);

  const [testCaseDoc, analysis] = await Promise.all([
    TestCase.create({
      owner: req.user._id,
      project: project?._id || null,
      bug: bug?._id || null,
      language: req.body.language,
      framework: req.body.framework,
      sourceCode: req.body.code,
      unitTestSuiteCode: result.unitTestSuiteCode,
      executionStatus: result.executionStatus || 'Generated Tests – Not Executed',
      cases: result.cases,
    }),
    AIAnalysis.create({
      owner: req.user._id,
      project: project?._id || null,
      bug: bug?._id || null,
      type: 'test_generation',
      language: req.body.language,
      title: `Test Suite (${req.body.framework} · ${result.cases.length} cases)`,
      inputPayload: { code: req.body.code, framework: req.body.framework },
      result,
      confidence: 88,
      severity: 'Info',
      errorCategory: 'Test Generation',
    }),
  ]);

  await logActivity({
    owner: req.user._id,
    action: 'ai_test_generation',
    entityType: 'test_case',
    entityId: testCaseDoc._id,
    summary: `Generated ${result.cases.length} test cases (${req.body.framework})`,
  });

  res.status(201).json({
    success: true,
    data: { testCase: testCaseDoc, analysis, result },
  });
});

export const analyzeScreenshot = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new AppError('Please upload a PNG, JPEG, or WEBP screenshot.', 400, 'FILE_REQUIRED');
  }

  const project = await verifyOptionalProject(req.body.projectId, req.user._id);
  const result = await analyzeScreenshotWithAI({
    buffer: req.file.buffer,
    mimeType: req.file.mimetype,
    notes: req.body.notes || '',
  });

  const analysis = await AIAnalysis.create({
    owner: req.user._id,
    project: project?._id || null,
    type: 'screenshot_analysis',
    language: String(result.detectedEnvironment || 'Unknown').slice(0, 80),
    title: `Screenshot: ${String(result.extractedError || '').slice(0, 140)}`,
    inputPayload: {
      fileName: req.file.originalname,
      mimeType: req.file.mimetype,
      sizeBytes: req.file.size,
      notes: req.body.notes || '',
    },
    result,
    confidence: 85,
    severity: result.severity,
    errorCategory: String(result.detectedEnvironment || 'Screenshot OCR').slice(0, 80),
  });

  await logActivity({
    owner: req.user._id,
    action: 'ai_screenshot_analysis',
    entityType: 'ai_analysis',
    entityId: analysis._id,
    summary: `Analyzed error screenshot (${result.detectedEnvironment})`,
  });

  res.status(201).json({
    success: true,
    data: analysis,
  });
});

export const listConversations = asyncHandler(async (req, res) => {
  const conversations = await ChatConversation.find({ owner: req.user._id })
    .populate('project', 'name language')
    .populate('bug', 'title severity status')
    .sort({ lastMessageAt: -1 })
    .limit(50)
    .lean();

  res.json({ success: true, data: conversations });
});

export const createConversation = asyncHandler(async (req, res) => {
  const project = await verifyOptionalProject(req.body.projectId, req.user._id);
  let bug = null;
  if (req.body.bugId) {
    bug = await Bug.findOne({ _id: req.body.bugId, owner: req.user._id });
    if (!bug) throw new AppError('Referenced bug not found or access denied.', 404, 'BUG_NOT_FOUND');
  }

  const conversation = await ChatConversation.create({
    owner: req.user._id,
    project: project?._id || null,
    bug: bug?._id || null,
    title: req.body.title,
  });

  const populated = await ChatConversation.findById(conversation._id)
    .populate('project', 'name language')
    .populate('bug', 'title severity status');

  res.status(201).json({ success: true, data: populated });
});

export const getConversationMessages = asyncHandler(async (req, res) => {
  const conversation = await ChatConversation.findOne({ _id: req.params.id, owner: req.user._id })
    .populate('project', 'name language description')
    .populate('bug', 'title severity status errorMessage');

  if (!conversation) {
    throw new AppError('Conversation not found or access denied.', 404, 'CONVERSATION_NOT_FOUND');
  }

  const messages = await ChatMessage.find({ conversation: conversation._id, owner: req.user._id })
    .sort({ createdAt: 1 })
    .lean();

  res.json({ success: true, data: { conversation, messages } });
});

export const sendConversationMessage = asyncHandler(async (req, res) => {
  const conversation = await ChatConversation.findOne({ _id: req.params.id, owner: req.user._id })
    .populate('project', 'name language description')
    .populate('bug', 'title severity status errorMessage stackTrace codeSnippet');

  if (!conversation) {
    throw new AppError('Conversation not found or access denied.', 404, 'CONVERSATION_NOT_FOUND');
  }

  const history = await ChatMessage.find({ conversation: conversation._id, owner: req.user._id })
    .sort({ createdAt: 1 })
    .lean();

  const assistantText = await generateDeveloperChatReply({
    project: conversation.project,
    bug: conversation.bug,
    history,
    userMessage: req.body.content,
  });

  const userMsg = await ChatMessage.create({
    conversation: conversation._id,
    owner: req.user._id,
    role: 'user',
    content: req.body.content,
  });

  const assistantMsg = await ChatMessage.create({
    conversation: conversation._id,
    owner: req.user._id,
    role: 'assistant',
    content: assistantText,
  });

  conversation.lastMessageAt = new Date();
  await conversation.save();

  res.status(201).json({
    success: true,
    data: { userMessage: userMsg, assistantMessage: assistantMsg },
  });
});

export const deleteConversation = asyncHandler(async (req, res) => {
  const conversation = await ChatConversation.findOneAndDelete({
    _id: req.params.id,
    owner: req.user._id,
  });

  if (!conversation) {
    throw new AppError('Conversation not found or access denied.', 404, 'CONVERSATION_NOT_FOUND');
  }

  await ChatMessage.deleteMany({ conversation: conversation._id, owner: req.user._id });

  res.json({ success: true, data: { message: 'Conversation deleted.' } });
});
