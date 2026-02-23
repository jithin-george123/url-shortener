const { logActivity } = require("../services/activityService");

function activityLogger(req, res, next) {
  req.logActivity = logActivity;
  next();
}

module.exports = {
  activityLogger
};
