import Bug, { BUG_SEVERITIES, BUG_STATUSES } from '../models/Bug.js';
import Project from '../models/Project.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { parsePagination, escapeRegex } from '../utils/pagination.js';
import { logActivity, createNotification } from '../utils/audit.js';

const RESOLVED_STATUSES = new Set(['Fixed', 'Resolved', 'Verified', 'Closed']);

export const listBugs = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query);
  const filter = { owner: req.user._id };

  if (req.query.projectId) filter.project = req.query.projectId;
  if (req.query.status && BUG_STATUSES.includes(req.query.status)) filter.status = req.query.status;
  if (req.query.severity && BUG_SEVERITIES.includes(req.query.severity)) filter.severity = req.query.severity;
  if (req.query.search) {
    const rx = new RegExp(escapeRegex(req.query.search), 'i');
    filter.$or = [{ title: rx }, { description: rx }, { errorMessage: rx }];
  }

  const order = req.query.order === 'asc' ? 1 : -1;
  let sort = { createdAt: order };
  if (req.query.sortBy === 'severity') {
    sort = { severity: order, createdAt: -1 };
  }

  const [bugs, total] = await Promise.all([
    Bug.find(filter)
      .populate('project', 'name language')
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .lean(),
    Bug.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data: bugs,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) || 1 },
  });
});

export const createBug = asyncHandler(async (req, res) => {
  const project = await Project.findOne({ _id: req.body.project, owner: req.user._id });
  if (!project) {
    throw new AppError('Referenced project not found or access denied.', 404, 'PROJECT_NOT_FOUND');
  }

  const resolvedAt = RESOLVED_STATUSES.has(req.body.status) ? new Date() : null;
  const bug = await Bug.create({
    ...req.body,
    language: req.body.language || project.language,
    owner: req.user._id,
    resolvedAt,
  });

  await logActivity({
    owner: req.user._id,
    action: 'bug_created',
    entityType: 'bug',
    entityId: bug._id,
    summary: `Reported ${bug.severity} bug "${bug.title}" in ${project.name}`,
  });

  if (bug.severity === 'Critical') {
    await createNotification({
      owner: req.user._id,
      title: 'Critical Defect Logged',
      message: `"${bug.title}" was logged as Critical in ${project.name}.`,
      level: 'critical',
      link: `/app/bugs/${bug._id}`,
    });
  }

  const populated = await Bug.findById(bug._id).populate('project', 'name language');

  res.status(201).json({
    success: true,
    data: populated,
  });
});

export const getBug = asyncHandler(async (req, res) => {
  const bug = await Bug.findOne({ _id: req.params.id, owner: req.user._id })
    .populate('project', 'name language')
    .populate('aiAnalysis');

  if (!bug) {
    throw new AppError('Bug not found or access denied.', 404, 'BUG_NOT_FOUND');
  }

  res.json({
    success: true,
    data: bug,
  });
});

export const updateBug = asyncHandler(async (req, res) => {
  const existing = await Bug.findOne({ _id: req.params.id, owner: req.user._id });
  if (!existing) {
    throw new AppError('Bug not found or access denied.', 404, 'BUG_NOT_FOUND');
  }

  if (req.body.project) {
    const project = await Project.findOne({ _id: req.body.project, owner: req.user._id });
    if (!project) {
      throw new AppError('Referenced project not found or access denied.', 404, 'PROJECT_NOT_FOUND');
    }
  }

  const nextStatus = req.body.status || existing.status;
  const updatePayload = { ...req.body };

  if (RESOLVED_STATUSES.has(nextStatus) && !existing.resolvedAt) {
    updatePayload.resolvedAt = new Date();
  } else if (!RESOLVED_STATUSES.has(nextStatus)) {
    updatePayload.resolvedAt = null;
  }

  const updated = await Bug.findByIdAndUpdate(
    existing._id,
    { $set: updatePayload },
    { new: true, runValidators: true }
  ).populate('project', 'name language');

  await logActivity({
    owner: req.user._id,
    action: 'bug_updated',
    entityType: 'bug',
    entityId: updated._id,
    summary: `Updated bug "${updated.title}" (${updated.status} · ${updated.severity})`,
  });

  res.json({
    success: true,
    data: updated,
  });
});

export const deleteBug = asyncHandler(async (req, res) => {
  const bug = await Bug.findOneAndDelete({ _id: req.params.id, owner: req.user._id });
  if (!bug) {
    throw new AppError('Bug not found or access denied.', 404, 'BUG_NOT_FOUND');
  }

  await logActivity({
    owner: req.user._id,
    action: 'bug_deleted',
    entityType: 'bug',
    entityId: bug._id,
    summary: `Deleted bug "${bug.title}"`,
  });

  res.json({
    success: true,
    data: { message: 'Bug deleted successfully.' },
  });
});
