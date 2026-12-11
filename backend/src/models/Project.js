const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  name: { type: String, required: true, trim: true, maxlength: 120 },
  description: { type: String, trim: true, maxlength: 2000, default: '' },
}, { timestamps: true });

projectSchema.index({ owner: 1, updatedAt: -1 });

module.exports = mongoose.model('Project', projectSchema);
