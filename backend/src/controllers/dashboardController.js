const Activity = require('../models/Activity');
const Project = require('../models/Project');
const { ISSUE_PRIORITIES, ISSUE_STATUSES, Issue } = require('../models/Issue');
const asyncHandler = require('../utils/asyncHandler');

const getDashboard = asyncHandler(async (req, res) => {
  const projectIds = await Project.find({ owner: req.user._id }).distinct('_id');
  const issueScope = { project: { $in: projectIds } };
  const [projectCount, statusGroups, priorityGroups, overdueIssues, recentActivity] = await Promise.all([
    Project.countDocuments({ owner: req.user._id }),
    Issue.aggregate([
      { $match: issueScope },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    Issue.aggregate([
      { $match: issueScope },
      { $group: { _id: '$priority', count: { $sum: 1 } } },
    ]),
    Issue.find({
      ...issueScope,
      status: { $ne: 'Completed' },
      dueDate: { $ne: null, $lt: new Date() },
    }).populate('project', 'name').sort({ dueDate: 1 }).limit(10),
    Activity.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .limit(10)
      .populate('project', 'name')
      .populate('issue', 'title'),
  ]);

  const byStatus = Object.fromEntries(ISSUE_STATUSES.map((status) => [status, 0]));
  const byPriority = Object.fromEntries(ISSUE_PRIORITIES.map((priority) => [priority, 0]));
  for (const item of statusGroups) byStatus[item._id] = item.count;
  for (const item of priorityGroups) byPriority[item._id] = item.count;

  res.json({
    data: {
      projectCount,
      issueCount: Object.values(byStatus).reduce((sum, count) => sum + count, 0),
      byStatus,
      byPriority,
      overdueIssues,
      recentActivity,
    },
  });
});

const listRecentActivity = asyncHandler(async (req, res) => {
  const limit = Number.parseInt(req.query.limit || '20', 10);
  const activity = await Activity.find({ user: req.user._id })
    .sort({ createdAt: -1 })
    .limit(limit)
    .populate('project', 'name')
    .populate('issue', 'title');
  res.json({ data: activity });
});

module.exports = { getDashboard, listRecentActivity };
