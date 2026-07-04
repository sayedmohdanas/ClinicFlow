/**
 * Utility functions for standardized Express responses
 */

/**
 * Send a success JSON response
 * @param {object} res - Express response object
 * @param {string} message - Success message
 * @param {any} data - Data payload to return
 * @param {number} statusCode - HTTP status code (default: 200)
 */
const successResponse = (res, message, data = null, statusCode = 200) => {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
  });
};

/**
 * Send an error JSON response
 * @param {object} res - Express response object
 * @param {string} message - Error message
 * @param {number} statusCode - HTTP status code (default: 500)
 * @param {any} errorDetails - Additional error details or stack trace
 */
const errorResponse = (res, message, statusCode = 500, errorDetails = null) => {
  const response = {
    success: false,
    message,
  };

  if (errorDetails && process.env.NODE_ENV !== "production") {
    response.error = errorDetails;
  }

  return res.status(statusCode).json(response);
};

module.exports = {
  success: successResponse,
  error: errorResponse,
};
