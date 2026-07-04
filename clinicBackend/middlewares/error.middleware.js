const AppError = require("../utils/appError");
const response = require("../utils/response");

/**
 * Handle Sequelize Unique Constraint Errors (e.g. duplicate email)
 */
const handleSequelizeUniqueConstraintError = (err) => {
  const message = err.errors.map((el) => el.message).join(". ");
  return new AppError(`Duplicate field value: ${message}`, 400);
};

/**
 * Handle Sequelize Validation Errors
 */
const handleSequelizeValidationError = (err) => {
  const message = err.errors.map((el) => el.message).join(". ");
  return new AppError(`Invalid input data: ${message}`, 400);
};

/**
 * Handle JWT Token Expired Errors
 */
const handleJWTExpiredError = () => {
  return new AppError("Your session token has expired. Please log in again.", 401);
};

/**
 * Handle JWT Invalid Signature Errors
 */
const handleJWTError = () => {
  return new AppError("Invalid session token. Please log in again.", 401);
};

/**
 * Global centralized error handling middleware for Express
 */
module.exports = (err, req, res, next) => {
  err.statusCode = err.statusCode || 500;
  err.status = err.status || "error";

  if (process.env.NODE_ENV === "development") {
    // Detailed error logging in development
    console.error("[DEV ERROR LOG]:", err);
    return response.error(res, err.message, err.statusCode, {
      stack: err.stack,
      error: err,
    });
  } else {
    // Production Error Handling
    let error = Object.assign(err);
    error.message = err.message;

    // Handle common Database / JWT errors specifically
    if (err.name === "SequelizeUniqueConstraintError") {
      error = handleSequelizeUniqueConstraintError(err);
    }
    if (err.name === "SequelizeValidationError") {
      error = handleSequelizeValidationError(err);
    }
    if (err.name === "TokenExpiredError") {
      error = handleJWTExpiredError();
    }
    if (err.name === "JsonWebTokenError") {
      error = handleJWTError();
    }

    // Operational, trusted errors: send friendly message to client
    if (error.isOperational) {
      return response.error(res, error.message, error.statusCode);
    }

    // Programming or untrusted errors: don't leak details to client
    console.error("[PRODUCTION SYSTEM ERROR]:", err);
    return response.error(res, "Something went wrong on our end. Please try again later.", 500);
  }
};
