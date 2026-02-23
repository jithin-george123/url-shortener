const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const helmet = require("helmet");

const apiRoutes = require("./routes/apiRoutes");
const { activityLogger } = require("./middleware/activityLogger");
const { handleRedirect } = require("./controllers/redirectController");
const { notFoundHandler, errorHandler } = require("./middleware/errorHandlers");

const app = express();

app.use(helmet());
app.use(
  cors({
    origin: process.env.CORS_ORIGIN || "*"
  })
);
app.use(express.json({ limit: "1mb" }));
app.use(morgan("dev"));
app.use(activityLogger);

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

app.use("/api", apiRoutes);
app.get("/:shortCode", handleRedirect);

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
