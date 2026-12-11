const Activity = require('../models/Activity');

function recordActivity({ user, project = null, issue = null, action, summary }) {
  return Activity.create({ user, project, issue, action, summary });
}

module.exports = { recordActivity };
