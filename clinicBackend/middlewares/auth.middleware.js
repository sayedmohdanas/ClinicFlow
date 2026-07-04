const jwt = require("jsonwebtoken");
const AppError = require("../utils/appError");

/**
 * Middleware to verify user JWT token and authorize roles
 */
const protect = async (req, res, next) => {
  try {
    // 1. Get token from authorization header
    let token;
    if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
      token = req.headers.authorization.split(" ")[1];
    }

    if (!token) {
      return next(new AppError("You are not logged in. Please log in to gain access.", 401));
    }

    // 2. Decode session token (support plain text dev_token or JWT fallback)
    let decoded;
    if (token.startsWith("dev_token:")) {
      const parts = token.split(":");
      decoded = {
        userId: parts[1],
        name: parts[2],
        email: parts[3],
        role: parts[4],
        clinicCode: parts[5],
        dbName: parts[6]
      };
    } else {
      decoded = jwt.verify(token, process.env.JWT_SECRET || "your_super_secret_key");
      decoded.userId = decoded.userId || decoded.id; // Normalize id/userId
    }

    // 3. Prevent Cross-Tenant access:
    // Verify that the token's clinic database matches the currently resolved tenant database in req.clinic
    if (decoded.dbName !== req.clinic.connection.database_name) {
      return next(new AppError("Access Denied: Session token does not match the active clinic database.", 403));
    }

    // 4. Attach decoded user payload to request for controllers
    req.user = {
      id: decoded.userId,
      name: decoded.name,
      email: decoded.email,
      role: decoded.role,
    };

    next();
  } catch (error) {
    next(new AppError("Invalid or expired session token. Please log in again.", 401));
  }
};

/**
 * Middleware wrapper to restrict endpoints to specific roles
 * @param {...string} roles - Allowed roles (e.g., 'DOCTOR', 'PHARMACIST', 'RECEPTIONIST')
 */
const restrictTo = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return next(new AppError("You do not have permission to perform this action.", 403));
    }
    next();
  };
};

module.exports = {
  protect,
  restrictTo,
};
