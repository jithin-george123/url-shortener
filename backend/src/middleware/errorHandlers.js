function notFoundHandler(req, res, next) {
  res.status(404).json({ message: "Resource not found" });
}

function errorHandler(err, req, res, next) {
  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    message: err.message || "Internal server error"
  });
}

module.exports = {
  notFoundHandler,
  errorHandler
};
