const mongoose = require('mongoose');

const activitySchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  project: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', default: null },
  issue: { type: mongoose.Schema.Types.ObjectId, ref: 'Issue', default: null },
  action: { type: String, required: true, maxlength: 40 },
  summary: { type: String, required: true, maxlength: 300 },
}, { timestamps: true });

activitySchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.model('Activity', activitySchema);
