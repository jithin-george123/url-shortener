const Activity = require("../models/Activity");

async function logActivity(payload) {
  try {
    await Activity.create(payload);
  } catch (error) {
    console.error("Activity log failed", error.message);
  }
}

module.exports = {
  logActivity
};
