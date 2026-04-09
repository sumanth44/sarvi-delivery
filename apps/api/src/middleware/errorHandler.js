function notFound(req, res) {
  res.status(404).json({ message: `Route not found: ${req.originalUrl}` });
}

function errorHandler(err, req, res, next) {
  console.error(err);
  if (res.headersSent) {
    return next(err);
  }
  return res.status(err.statusCode || 500).json({
    message: err.message || 'Internal server error.'
  });
}

module.exports = { notFound, errorHandler };
