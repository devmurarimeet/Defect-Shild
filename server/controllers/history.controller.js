import AIAnalysis, { ANALYSIS_TYPES } from '../models/AIAnalysis.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { parsePagination, escapeRegex } from '../utils/pagination.js';

export const listHistory = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query);
  const filter = { owner: req.user._id };

  if (req.query.type && ANALYSIS_TYPES.includes(req.query.type)) {
    filter.type = req.query.type;
  }
  if (req.query.language) {
    filter.language = new RegExp(`^${escapeRegex(req.query.language)}$`, 'i');
  }
  if (req.query.saved === 'true') {
    filter.isSaved = true;
  }
  if (req.query.search) {
    const rx = new RegExp(escapeRegex(req.query.search), 'i');
    filter.$or = [{ title: rx }, { errorCategory: rx }];
  }

  const [items, total] = await Promise.all([
    AIAnalysis.find(filter)
      .populate('project', 'name language')
      .populate('bug', 'title status severity')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    AIAnalysis.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data: items,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) || 1 },
  });
});

export const toggleSavedAnalysis = asyncHandler(async (req, res) => {
  const analysis = await AIAnalysis.findOne({ _id: req.params.id, owner: req.user._id });
  if (!analysis) {
    throw new AppError('Analysis record not found or access denied.', 404, 'ANALYSIS_NOT_FOUND');
  }

  analysis.isSaved = !analysis.isSaved;
  await analysis.save();

  res.json({
    success: true,
    data: analysis,
  });
});
