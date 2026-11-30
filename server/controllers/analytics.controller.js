import Bug from '../models/Bug.js';
import Project from '../models/Project.js';
import AIAnalysis from '../models/AIAnalysis.js';
import CodeSubmission from '../models/CodeSubmission.js';
import TestCase from '../models/TestCase.js';
import ActivityLog from '../models/ActivityLog.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const RESOLVED_LIST = ['Fixed', 'Resolved', 'Verified', 'Closed'];

export const getDashboardOverview = asyncHandler(async (req, res) => {
  const ownerId = req.user._id;
  const sevenDaysAgo = new Date(Date.now() - 6 * 24 * 60 * 60 * 1000);
  sevenDaysAgo.setHours(0, 0, 0, 0);

  const [
    totalProjects,
    totalBugs,
    resolvedBugs,
    openBugs,
    criticalDefects,
    severityAgg,
    weeklyCreatedAgg,
    weeklyResolvedAgg,
    recentActivity,
    recentProjects,
    totalAnalyses,
    resolvedTimingAgg,
    testCaseDocs,
    reviewAgg,
  ] = await Promise.all([
    Project.countDocuments({ owner: ownerId }),
    Bug.countDocuments({ owner: ownerId }),
    Bug.countDocuments({ owner: ownerId, status: { $in: RESOLVED_LIST } }),
    Bug.countDocuments({ owner: ownerId, status: { $in: ['Open', 'In Progress'] } }),
    Bug.countDocuments({ owner: ownerId, severity: 'Critical', status: { $in: ['Open', 'In Progress'] } }),
    Bug.aggregate([
      { $match: { owner: ownerId } },
      { $group: { _id: '$severity', count: { $sum: 1 } } },
    ]),
    Bug.aggregate([
      { $match: { owner: ownerId, createdAt: { $gte: sevenDaysAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          reported: { $sum: 1 },
        },
      },
    ]),
    Bug.aggregate([
      { $match: { owner: ownerId, resolvedAt: { $gte: sevenDaysAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$resolvedAt' } },
          resolved: { $sum: 1 },
        },
      },
    ]),
    ActivityLog.find({ owner: ownerId }).sort({ createdAt: -1 }).limit(10).lean(),
    Project.find({ owner: ownerId }).sort({ updatedAt: -1 }).limit(6).lean(),
    AIAnalysis.countDocuments({ owner: ownerId }),
    Bug.aggregate([
      { $match: { owner: ownerId, resolvedAt: { $ne: null } } },
      {
        $project: {
          hours: { $divide: [{ $subtract: ['$resolvedAt', '$createdAt'] }, 1000 * 60 * 60] },
        },
      },
      { $group: { _id: null, avgHours: { $avg: '$hours' } } },
    ]),
    TestCase.find({ owner: ownerId }).select('cases').lean(),
    CodeSubmission.aggregate([
      { $match: { owner: ownerId, mode: 'review', qualityScore: { $ne: null } } },
      { $group: { _id: null, avgQuality: { $avg: '$qualityScore' } } },
    ]),
  ]);

  const resolutionRate = totalBugs > 0 ? Math.round((resolvedBugs / totalBugs) * 100) : 0;
  const avgResolutionHours = resolvedTimingAgg[0]?.avgHours
    ? Math.max(1, Math.round(resolvedTimingAgg[0].avgHours))
    : 0;

  let totalCases = 0;
  let passedCases = 0;
  for (const doc of testCaseDocs) {
    for (const tc of doc.cases || []) {
      totalCases += 1;
      if (tc.status === 'Passed' || !tc.status) passedCases += 1;
    }
  }
  const testPassRate = totalCases > 0 ? Math.round((passedCases / totalCases) * 100) : 0;
  const avgCodeQuality = reviewAgg[0]?.avgQuality ? Math.round(reviewAgg[0].avgQuality) : 0;

  const severityOrder = ['Critical', 'High', 'Medium', 'Low'];
  const sevMap = new Map(severityAgg.map((s) => [s._id, s.count]));
  const severityDistribution = severityOrder.map((severity) => ({
    severity,
    count: sevMap.get(severity) || 0,
  }));

  const createdMap = new Map(weeklyCreatedAgg.map((d) => [d._id, d.reported]));
  const resolvedMap = new Map(weeklyResolvedAgg.map((d) => [d._id, d.resolved]));
  const weeklyTrends = [];
  for (let i = 6; i >= 0; i -= 1) {
    const d = new Date(Date.now() - i * 24 * 60 * 60 * 1000);
    const key = d.toISOString().slice(0, 10);
    weeklyTrends.push({
      date: key.slice(5),
      reported: createdMap.get(key) || 0,
      resolved: resolvedMap.get(key) || 0,
    });
  }

  res.json({
    success: true,
    data: {
      kpis: {
        totalProjects,
        totalBugs,
        resolvedBugs,
        openBugs,
        criticalDefects,
        resolutionRate,
        totalAnalyses,
        avgResolutionHours,
        testPassRate,
        totalTestCases: totalCases,
        avgCodeQuality,
      },
      severityDistribution,
      weeklyTrends,
      recentActivity,
      recentProjects,
    },
  });
});

export const getDetailedAnalytics = asyncHandler(async (req, res) => {
  const ownerId = req.user._id;

  const [
    statusBreakdown,
    severityBreakdown,
    languageDistribution,
    commonErrorTypes,
    projectStats,
    monthlyTrends,
    codeQualityTrends,
  ] = await Promise.all([
    Bug.aggregate([
      { $match: { owner: ownerId } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    Bug.aggregate([
      { $match: { owner: ownerId } },
      { $group: { _id: '$severity', count: { $sum: 1 } } },
    ]),
    Bug.aggregate([
      { $match: { owner: ownerId } },
      { $group: { _id: '$language', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 8 },
    ]),
    AIAnalysis.aggregate([
      { $match: { owner: ownerId } },
      { $group: { _id: '$errorCategory', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 8 },
    ]),
    Bug.aggregate([
      { $match: { owner: ownerId } },
      {
        $group: {
          _id: '$project',
          total: { $sum: 1 },
          resolved: {
            $sum: { $cond: [{ $in: ['$status', RESOLVED_LIST] }, 1, 0] },
          },
          critical: {
            $sum: { $cond: [{ $eq: ['$severity', 'Critical'] }, 1, 0] },
          },
        },
      },
      {
        $lookup: {
          from: 'projects',
          localField: '_id',
          foreignField: '_id',
          as: 'projectDoc',
        },
      },
      { $unwind: { path: '$projectDoc', preserveNullAndEmptyArrays: true } },
      {
        $project: {
          projectId: '$_id',
          projectName: { $ifNull: ['$projectDoc.name', 'Unknown Project'] },
          language: { $ifNull: ['$projectDoc.language', 'N/A'] },
          total: 1,
          resolved: 1,
          critical: 1,
        },
      },
      { $sort: { total: -1 } },
    ]),
    Bug.aggregate([
      { $match: { owner: ownerId } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
          total: { $sum: 1 },
          resolved: {
            $sum: { $cond: [{ $in: ['$status', RESOLVED_LIST] }, 1, 0] },
          },
        },
      },
      { $sort: { _id: 1 } },
      { $limit: 12 },
    ]),
    CodeSubmission.find({ owner: ownerId, mode: 'review', qualityScore: { $ne: null } })
      .sort({ createdAt: 1 })
      .limit(12)
      .select('language qualityScore createdAt')
      .lean(),
  ]);

  res.json({
    success: true,
    data: {
      statusBreakdown: statusBreakdown.map((s) => ({ status: s._id, count: s.count })),
      severityBreakdown: severityBreakdown.map((s) => ({ severity: s._id, count: s.count })),
      languageDistribution: languageDistribution.map((l) => ({ language: l._id || 'Unknown', count: l.count })),
      commonErrorTypes: commonErrorTypes.map((e) => ({ category: e._id || 'General', count: e.count })),
      projectStats,
      monthlyTrends: monthlyTrends.map((m) => ({ month: m._id, total: m.total, resolved: m.resolved })),
      codeQualityTrends: codeQualityTrends.map((c, idx) => ({
        label: `${c.language} #${idx + 1}`,
        score: c.qualityScore,
      })),
    },
  });
});
