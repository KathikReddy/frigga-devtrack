const ApiError = require('../utils/ApiError');

function notFound(req, res, next) {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
}

function errorHandler(err, req, res, next) {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal server error.';
  let details = err.details;

  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = 'Request validation failed.';
    details = Object.values(err.errors).map(({ path, message: errorMessage }) => ({
      field: path,
      message: errorMessage,
    }));
  } else if (err.name === 'CastError') {
    statusCode = 400;
    message = 'Invalid resource identifier.';
  } else if (err.code === 11000) {
    statusCode = 409;
    message = 'A resource with that value already exists.';
  } else if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Authentication token is invalid or expired.';
  } else if (err.status === 400 || err.status === 413) {
    statusCode = err.status;
    message = err.status === 413 ? 'Request body is too large.' : 'Malformed request body.';
  } else if (err instanceof ApiError) {
    statusCode = err.statusCode;
    message = err.message;
  } else if (!(err instanceof ApiError)) {
    statusCode = 500;
    message = 'Internal server error.';
  }

  if (statusCode >= 500) {
    console.error(err);
  }

  const payload = { error: { message } };
  if (details) payload.error.details = details;
  if (process.env.NODE_ENV === 'development' && statusCode >= 500) {
    payload.error.stack = err.stack;
  }

  res.status(statusCode).json(payload);
}

module.exports = { errorHandler, notFound };
