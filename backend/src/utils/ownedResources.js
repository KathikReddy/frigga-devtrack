const ApiError = require('./ApiError');
const Project = require('../models/Project');
const { Issue } = require('../models/Issue');

async function findOwnedProject(projectId, userId) {
  const project = await Project.findOne({ _id: projectId, owner: userId });
  if (!project) throw new ApiError(404, 'Project not found.');
  return project;
}

async function findOwnedIssue(issueId, userId) {
  const issue = await Issue.findById(issueId);
  if (!issue) throw new ApiError(404, 'Issue not found.');
  const project = await Project.findOne({ _id: issue.project, owner: userId });
  if (!project) throw new ApiError(404, 'Issue not found.');
  return issue;
}

module.exports = { findOwnedIssue, findOwnedProject };
