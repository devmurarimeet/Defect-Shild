import Project from '../models/Project.js';
import Bug from '../models/Bug.js';
import AIAnalysis from '../models/AIAnalysis.js';
import CodeSubmission from '../models/CodeSubmission.js';
import TestCase from '../models/TestCase.js';
import ChatConversation from '../models/ChatConversation.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { parsePagination, escapeRegex } from '../utils/pagination.js';
import { logActivity } from '../utils/audit.js';
import { seedWorkspaceForUser } from '../seed/seedDemoData.js';

export const seedMyDemoData = asyncHandler(async (req, res) => {
  const result = await seedWorkspaceForUser({ ownerId: req.user._id, manageConnection: false });
  res.status(201).json({
    success: true,
    data: result,
  });
});

export const listProjects = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query);
  const filter = { owner: req.user._id };

  if (req.query.status && ['active', 'archived'].includes(req.query.status)) {
    filter.status = req.query.status;
  }
  if (req.query.language) {
    filter.language = new RegExp(`^${escapeRegex(req.query.language)}$`, 'i');
  }
  if (req.query.search) {
    const rx = new RegExp(escapeRegex(req.query.search), 'i');
    filter.$or = [{ name: rx }, { description: rx }];
  }

  const [projects, total] = await Promise.all([
    Project.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    Project.countDocuments(filter),
  ]);

  const projectIds = projects.map((p) => p._id);
  const bugAgg = await Bug.aggregate([
    { $match: { owner: req.user._id, project: { $in: projectIds } } },
    {
      $group: {
        _id: '$project',
        totalBugs: { $sum: 1 },
        openBugs: {
          $sum: { $cond: [{ $in: ['$status', ['Open', 'In Progress']] }, 1, 0] },
        },
        criticalBugs: {
          $sum: { $cond: [{ $eq: ['$severity', 'Critical'] }, 1, 0] },
        },
      },
    },
  ]);

  const statsMap = new Map(bugAgg.map((b) => [b._id.toString(), b]));
  const enriched = projects.map((p) => {
    const s = statsMap.get(p._id.toString()) || { totalBugs: 0, openBugs: 0, criticalBugs: 0 };
    return { ...p, stats: { totalBugs: s.totalBugs, openBugs: s.openBugs, criticalBugs: s.criticalBugs } };
  });

  res.json({
    success: true,
    data: enriched,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) || 1 },
  });
});

export const createProject = asyncHandler(async (req, res) => {
  const project = await Project.create({
    ...req.body,
    owner: req.user._id,
  });

  await logActivity({
    owner: req.user._id,
    action: 'project_created',
    entityType: 'project',
    entityId: project._id,
    summary: `Created project "${project.name}" (${project.language})`,
  });

  res.status(201).json({
    success: true,
    data: project,
  });
});

export const getProject = asyncHandler(async (req, res) => {
  const project = await Project.findOne({ _id: req.params.id, owner: req.user._id }).lean();
  if (!project) {
    throw new AppError('Project not found or access denied.', 404, 'PROJECT_NOT_FOUND');
  }

  const [bugs, severityBreakdown, statusBreakdown] = await Promise.all([
    Bug.find({ project: project._id, owner: req.user._id }).sort({ createdAt: -1 }).limit(50).lean(),
    Bug.aggregate([
      { $match: { project: project._id, owner: req.user._id } },
      { $group: { _id: '$severity', count: { $sum: 1 } } },
    ]),
    Bug.aggregate([
      { $match: { project: project._id, owner: req.user._id } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
  ]);

  res.json({
    success: true,
    data: {
      project,
      bugs,
      analytics: {
        totalBugs: bugs.length,
        severityBreakdown,
        statusBreakdown,
      },
    },
  });
});

export const updateProject = asyncHandler(async (req, res) => {
  const project = await Project.findOneAndUpdate(
    { _id: req.params.id, owner: req.user._id },
    { $set: req.body },
    { new: true, runValidators: true }
  );

  if (!project) {
    throw new AppError('Project not found or access denied.', 404, 'PROJECT_NOT_FOUND');
  }

  await logActivity({
    owner: req.user._id,
    action: 'project_updated',
    entityType: 'project',
    entityId: project._id,
    summary: `Updated project "${project.name}"`,
  });

  res.json({
    success: true,
    data: project,
  });
});

export const deleteProject = asyncHandler(async (req, res) => {
  const project = await Project.findOneAndDelete({ _id: req.params.id, owner: req.user._id });
  if (!project) {
    throw new AppError('Project not found or access denied.', 404, 'PROJECT_NOT_FOUND');
  }

  await Promise.all([
    Bug.deleteMany({ project: project._id, owner: req.user._id }),
    AIAnalysis.updateMany({ project: project._id, owner: req.user._id }, { $set: { project: null } }),
    CodeSubmission.updateMany({ project: project._id, owner: req.user._id }, { $set: { project: null } }),
    TestCase.updateMany({ project: project._id, owner: req.user._id }, { $set: { project: null } }),
    ChatConversation.updateMany({ project: project._id, owner: req.user._id }, { $set: { project: null } }),
  ]);

  await logActivity({
    owner: req.user._id,
    action: 'project_deleted',
    entityType: 'project',
    entityId: project._id,
    summary: `Deleted project "${project.name}" and associated bugs`,
  });

  res.json({
    success: true,
    data: { message: 'Project deleted successfully.' },
  });
});
