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

    // 2. Decode session token (support plain text dev_token or JWT)
    let decoded;
    if (token.startsWith("dev_token:")) {
      // Lightweight token: dev_token:<userId>:<clinicCode>:<dbName>:<roleId>
      const parts = token.split(":");
      decoded = {
        userId: parts[1],
        clinicCode: parts[2],
        dbName: parts[3],
        roleId: parts[4]
      };
    } else {
      decoded = jwt.verify(token, process.env.JWT_SECRET || "your_super_secret_key");
      decoded.userId = decoded.userId || decoded.id;
    }

    // 3. Cross-tenant guard
    const requestedClinicCode = req.clinic?.clinic_code;
    const tokenClinicCode = decoded.clinicCode;

    if (tokenClinicCode && requestedClinicCode && tokenClinicCode !== requestedClinicCode) {
      return next(new AppError("Access Denied: Your session belongs to a different clinic.", 403));
    }

    // 4. Load User & Role in real-time to ensure permissions are up to date
    if (!req.models || !req.models.User) {
      return next(new AppError("Database connection not established.", 500));
    }
    
    const User = req.models.User;
    const Role = req.models.Role;

    const user = await User.findByPk(decoded.userId, {
      include: [{ model: Role, as: 'role_info' }]
    });

    if (!user || user.status !== 'ACTIVE') {
      return next(new AppError("The user belonging to this token no longer exists or is inactive.", 401));
    }

    // 5. Attach decoded user payload to request for controllers
    req.user = {
      id: user.id,
      name: user.name,
      email: user.email,
      role_id: user.role_id,
      role_name: user.role_info?.name || user.role,
      permissions: user.role_info?.permissions || {},
    };

    next();
  } catch (error) {
    next(new AppError("Invalid or expired session token. Please log in again.", 401));
  }
};

/**
 * Middleware wrapper to restrict endpoints to specific roles (Legacy, use requirePermission instead)
 */
const restrictTo = (...roles) => {
  return (req, res, next) => {
    if (req.user.role_name === "Clinic Admin" || req.user.role_name === "ROOT") return next();
    
    if (!roles.includes(req.user.role_name)) {
      return next(new AppError("You do not have permission to perform this action.", 403));
    }
    next();
  };
};

/**
 * Modern RBAC Middleware
 * Validates module is enabled AND user has permission
 * @param {string} module - The module name (e.g. 'patients')
 * @param {string} action - The action required (e.g. 'create')
 */
const requirePermission = (module, action) => {
  return (req, res, next) => {
    // 1. Check if the module is enabled for this clinic
    const allowedModules = req.clinic?.allowed_modules || [];
    
    // Core modules that are always enabled implicitly if not in array
    const alwaysEnabled = ['staff', 'roles', 'settings', 'reports', 'master'];
    
    if (!alwaysEnabled.includes(module)) {
      // Check if the module exists and is enabled in the clinic's allowed_modules array (which stores objects: {id, enabled})
      const isModuleEnabled = allowedModules.some(m => m.id === module && m.enabled === true);
      if (!isModuleEnabled) {
        return next(new AppError(`The ${module} module is currently disabled for this clinic.`, 403));
      }
    }

    // 2. Check Role Permissions
    if (req.user.role_name === "Clinic Admin" || req.user.role_name === "ROOT") {
      return next(); // Clinic Admin always has full access to enabled modules
    }

    const userModulePerms = req.user.permissions[module] || [];
    if (!userModulePerms.includes(action)) {
      return next(new AppError(`You do not have permission to ${action} ${module}.`, 403));
    }

    next();
  };
};

module.exports = {
  protect,
  restrictTo,
  requirePermission
};
