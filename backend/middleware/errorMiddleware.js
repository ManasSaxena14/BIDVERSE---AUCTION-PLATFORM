const ErrorResponse = require('../utils/errorResponse');

/**
 * Global Error Handling Middleware
 * Maps specialized database and operational errors to institutional responses
 */
const errorHandler = (err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;

  /**
   * System Logs
   */

  /**
   * Resource Identification Failures (Mongoose CastError)
   */
  if (err.name === 'CastError') {
    const message = `Resource identification failure: Invalid ID [${err.value}]`;
    error = new ErrorResponse(message, 404);
  }

  /**
   * Entity Redundancy Failures (Mongoose Duplicate Key)
   */
  if (err.code === 11000) {
    const message = 'Entity redundancy detected: Duplicate unique attribute provided.';
    error = new ErrorResponse(message, 400);
  }

  /**
   * Schema Constrainment Failures (Mongoose ValidationError)
   */
  if (err.name === 'ValidationError') {
    const message = Object.values(err.errors).map(val => val.message);
    error = new ErrorResponse(message, 400);
  }

  /**
   * Malformed JSON bodies (body-parser) are client errors, not server errors
   */
  if (err.type === 'entity.parse.failed') {
    error = new ErrorResponse('Malformed JSON request body.', 400);
  }

  // Honour status codes set by Express/middleware (err.status) as well as ours.
  const statusCode = error.statusCode || err.statusCode || err.status || 500;

  // Never leak internal details (driver errors, file paths…) to clients in production.
  const hideDetails = statusCode >= 500 && process.env.NODE_ENV === 'production';
  if (statusCode >= 500) console.error('[ERROR]', err);

  res.status(statusCode).json({
    success: false,
    message: hideDetails ? 'Internal server error. Please try again later.' : error.message || 'Internal Protocol Error'
  });
};

module.exports = errorHandler;


