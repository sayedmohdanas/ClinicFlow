/**
 * Custom Operational Error Class for Express Application
 */
class AppError extends Error {
  /**
   * @param {string} message - The error message
   * @param {number} statusCode - The HTTP status code
   */
  constructor(message, statusCode) {
    super(message);

    this.statusCode = statusCode;
    // Status will be 'fail' for 4xx errors, 'error' for 5xx errors
    this.status = `${statusCode}`.startsWith("4") ? "fail" : "error";
    
    // Mark as operational error (errors we expect, e.g. validation fails)
    // Non-operational errors represent bugs or server crashes
    this.isOperational = true;

    // Capture the call stack trace and hide constructor call from it
    Error.captureStackTrace(this, this.constructor);
  }
}

module.exports = AppError;
