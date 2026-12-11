const Activity = require('../models/Activity');
const Project = require('../models/Project');
const { Issue } = require('../models/Issue');
const asyncHandler = require('../utils/asyncHandler');
const escapeRegex = require('../utils/escapeRegex');
const { findOwnedProject } = require('../utils/ownedResources');
const { recordActivity } = require('../utils/activity');

const listProjects = asyncHandler(async (req, res) => {
  const filter = { owner: req.user._id };
  if (req.query.search) {
    const search = new RegExp(escapeRegex(req.query.search), 'i');
    filter.$or = [{ name: search }, { description: search }];
  }
  const projects = await Project.find(filter).sort({ updatedAt: -1 });
  res.json({ data: projects });
});

const createProject = asyncHandler(async (req, res) => {
  const project = await Project.create({
    owner: req.user._id,
    name: req.body.name,
    description: req.body.description || '',
  });
  await recordActivity({
    user: req.user._id,
    project: project._id,
    action: 'project.created',
    summary: `Created project "${project.name}"`,
  });
  res.status(201).json({ data: project });
});

const getProject = asyncHandler(async (req, res) => {
  const project = await findOwnedProject(req.params.projectId, req.user._id);
  res.json({ data: project });
});

const updateProject = asyncHandler(async (req, res) => {
  const project = await findOwnedProject(req.params.projectId, req.user._id);
  if (req.body.name !== undefined) project.name = req.body.name;
  if (req.body.description !== undefined) project.description = req.body.description;
  await project.save();

  await recordActivity({
    user: req.user._id,
    project: project._id,
    action: 'project.updated',
    summary: `Updated project "${project.name}"`,
  });
  res.json({ data: project });
});

const deleteProject = asyncHandler(async (req, res) => {
  const project = await findOwnedProject(req.params.projectId, req.user._id);
  const issueIds = await Issue.find({ project: project._id }).distinct('_id');
  await Activity.updateMany(
    { $or: [{ project: project._id }, { issue: { $in: issueIds } }] },
    { $set: { project: null, issue: null } },
  );
  await Issue.deleteMany({ project: project._id });
  await project.deleteOne();
  await recordActivity({
    user: req.user._id,
    action: 'project.deleted',
    summary: `Deleted project "${project.name}"`,
  });
  res.status(204).end();
});

module.exports = { createProject, deleteProject, getProject, listProjects, updateProject };
