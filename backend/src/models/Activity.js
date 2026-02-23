const mongoose = require("mongoose");

const activitySchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ["LINK_CREATED", "LINK_DELETED", "LINK_CLICKED"],
      required: true
    },
    shortCode: {
      type: String,
      required: true
    },
    originalUrl: {
      type: String,
      required: true
    },
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {}
    },
    createdAt: {
      type: Date,
      default: Date.now,
      index: true
    }
  },
  {
    versionKey: false
  }
);

module.exports = mongoose.model("Activity", activitySchema);
