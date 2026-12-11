const mongoose = require('mongoose');

const ISSUE_TYPES = ['bug', 'feature', 'task'];
const ISSUE_PRIORITIES = ['low', 'medium', 'high', 'critical'];
const ISSUE_STATUSES = ['To Do', 'In Progress', 'Testing', 'Completed'];

const issueSchema = new mongoose.Schema({
  project: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true, index: true },
  title: { type: String, required: true, trim: true, maxlength: 200 },
  description: { type: String, trim: true, maxlength: 5000, default: '' },
  type: { type: String, enum: ISSUE_TYPES, required: true, default: 'task' },
  priority: { type: String, enum: ISSUE_PRIORITIES, required: true, default: 'medium' },
  status: { type: String, enum: ISSUE_STATUSES, required: true, default: 'To Do' },
  dueDate: { type: Date, default: null },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
}, { timestamps: true });

issueSchema.index({ project: 1, status: 1, priority: 1, dueDate: 1 });

module.exports = {
  ISSUE_PRIORITIES,
  ISSUE_STATUSES,
  ISSUE_TYPES,
  Issue: mongoose.model('Issue', issueSchema),
};
