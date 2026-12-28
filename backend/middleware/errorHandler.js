function errorHandler(err, req, res, next) {
  console.error(`[FreshMart Error] ${req.method} ${req.originalUrl}:`, err);

  const statusCode = err.status || err.statusCode || 500;
  const isDev = process.env.NODE_ENV === "development";
  const message = statusCode >= 500 && !isDev
    ? "An unexpected error occurred on the server."
    : (err.message || "Internal Server Error");

  res.status(statusCode).json({
    success: false,
    message,
    ...(isDev && { stack: err.stack })
  });
}

module.exports = errorHandler;
