const express = require("express");
const urlRoutes = require("./urlRoutes");
const activityRoutes = require("./activityRoutes");

const router = express.Router();

router.use("/urls", urlRoutes);
router.use("/activities", activityRoutes);

module.exports = router;
