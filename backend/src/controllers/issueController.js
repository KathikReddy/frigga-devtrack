const Activity = require('../models/Activity');
const Project = require('../models/Project');
const { Issue } = require('../models/Issue');
const { recordActivity } = require('../utils/activity');
const asyncHandler = require('../utils/asyncHandler');
const escapeRegex = require('../utils/escapeRegex');
const { findOwnedIssue, findOwnedProject } = require('../utils/ownedResources');

const editableFields = ['title', 'description', 'type', 'priority', 'status', 'dueDate'];

const listIssues = asyncHandler(async (req, res) => {
  let projectIds;
  if (req.query.projectId) {
    const project = await findOwnedProject(req.query.projectId, req.user._id);
    projectIds = [project._id];
  } else {
    projectIds = await Project.find({ owner: req.user._id }).distinct('_id');
  }

  const filter = { project: { $in: projectIds } };
  for (const key of ['status', 'priority', 'type']) {
    if (req.query[key]) filter[key] = req.query[key];
  }
  if (req.query.dueBefore || req.query.dueAfter) {
    filter.dueDate = {};
    if (req.query.dueBefore) filter.dueDate.$lte = new Date(req.query.dueBefore);
    if (req.query.dueAfter) filter.dueDate.$gte = new Date(req.query.dueAfter);
  }
  if (req.query.search) {
    const search = new RegExp(escapeRegex(req.query.search), 'i');
    filter.$or = [{ title: search }, { description: search }];
  }

  const page = Number.parseInt(req.query.page || '1', 10);
  const limit = Number.parseInt(req.query.limit || '50', 10);
  const [issues, total] = await Promise.all([
    Issue.find(filter)
      .populate('project', 'name')
      .sort({ updatedAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Issue.countDocuments(filter),
  ]);
  res.json({ data: issues, pagination: { page, limit, total } });
});

const createIssue = asyncHandler(async (req, res) => {
  const project = await findOwnedProject(req.body.projectId, req.user._id);
  const issue = await Issue.create({
    project: project._id,
    title: req.body.title,
    description: req.body.description || '',
    type: req.body.type || 'task',
    priority: req.body.priority || 'medium',
    status: req.body.status || 'To Do',
    dueDate: req.body.dueDate || null,
    createdBy: req.user._id,
    updatedBy: req.user._id,
  });
  await recordActivity({
    user: req.user._id,
    project: project._id,
    issue: issue._id,
    action: 'issue.created',
    summary: `Created issue "${issue.title}"`,
  });
  await issue.populate('project', 'name');
  res.status(201).json({ data: issue });
});

const getIssue = asyncHandler(async (req, res) => {
  const issue = await findOwnedIssue(req.params.issueId, req.user._id);
  await issue.populate('project', 'name');
  res.json({ data: issue });
});

const updateIssue = asyncHandler(async (req, res) => {
  const issue = await findOwnedIssue(req.params.issueId, req.user._id);
  let project = null;
  if (req.body.projectId !== undefined) {
    project = await findOwnedProject(req.body.projectId, req.user._id);
    issue.project = project._id;
  } else {
    project = await findOwnedProject(issue.project, req.user._id);
  }

  for (const field of editableFields) {
    if (req.body[field] !== undefined) issue[field] = req.body[field];
  }
  issue.updatedBy = req.user._id;
  await issue.save();
  await recordActivity({
    user: req.user._id,
    project: project._id,
    issue: issue._id,
    action: 'issue.updated',
    summary: `Updated issue "${issue.title}"`,
  });
  await issue.populate('project', 'name');
  res.json({ data: issue });
});

const deleteIssue = asyncHandler(async (req, res) => {
  const issue = await findOwnedIssue(req.params.issueId, req.user._id);
  const projectId = issue.project;
  await Activity.updateMany({ issue: issue._id }, { $set: { issue: null } });
  await issue.deleteOne();
  await recordActivity({
    user: req.user._id,
    project: projectId,
    action: 'issue.deleted',
    summary: `Deleted issue "${issue.title}"`,
  });
  res.status(204).end();
});

module.exports = { createIssue, deleteIssue, getIssue, listIssues, updateIssue };
