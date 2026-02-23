const Activity = require("../models/Activity");

async function listActivities(req, res, next) {
  try {
    const requested = Number(req.query.limit || 50);
    const limit = Math.min(Math.max(requested, 1), 200);

    const rows = await Activity.find({})
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();

    res.json(rows);
  } catch (error) {
    next(error);
  }
}

module.exports = {
  listActivities
};
