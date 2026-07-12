const AppError = require("../utils/appError");

const DEFAULT_MODULES = [
  { id: "patients", enabled: true },
  { id: "medical", enabled: true },
  { id: "appointments", enabled: true },
  { id: "billing", enabled: true },
  { id: "pharmacy", enabled: true },
  { id: "laboratory", enabled: true },
  { id: "staff", enabled: true },
  { id: "roles", enabled: true },
  { id: "reports", enabled: true },
  { id: "settings", enabled: true }
];

const MODULE_DISPLAY_NAMES = {
  patients: "Patients",
  medical: "Medical",
  appointments: "Appointments",
  billing: "Billing",
  pharmacy: "Pharmacy",
  laboratory: "Laboratory",
  staff: "Staff",
  roles: "Roles",
  reports: "Reports",
  settings: "Settings"
};

/**
 * Middleware to require a specific clinic module to be enabled
 * @param {string} moduleId - The module ID to check
 */
const requireModule = (moduleId) => {
  return (req, res, next) => {
    // 1. Resolve clinic's allowed modules (with system default list fallback)
    const allowedModules = req.clinic.allowed_modules || DEFAULT_MODULES;

    // 2. Find matching module
    const targetModule = allowedModules.find((m) => m.id === moduleId);

    // 3. If module exists and is enabled, proceed
    if (targetModule && targetModule.enabled === true) {
      return next();
    }

    // 4. Otherwise return 403 Forbidden with exact format
    const displayName = MODULE_DISPLAY_NAMES[moduleId] || (moduleId.charAt(0).toUpperCase() + moduleId.slice(1));
    return res.status(403).json({
      success: false,
      message: `${displayName} module is disabled for this clinic.`
    });
  };
};

module.exports = requireModule;
