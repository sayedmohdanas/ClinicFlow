const Clinic = require("../models/clinic.model");
const TenantConnection = require("../models/tenantConnection.model");
const { getTenantConnection } = require("../utils/dbManager");

/**
 * Express Middleware to resolve and inject the tenant's database connection
 */
const tenantResolver = async (req, res, next) => {
  try {
    // 1. Extract the clinic code from request headers (x-clinic-code)
    const clinicCode = req.headers["x-clinic-code"] || req.query.clinicCode;

    if (!clinicCode) {
      return res.status(400).json({
        success: false,
        message: "Missing 'x-clinic-code' header. Please identify the clinic.",
      });
    }

    // 2. Look up the clinic registry in the Master Database with its connection registry
    const clinic = await Clinic.findOne({
      where: {
        clinic_code: clinicCode.toLowerCase().trim(),
        status: true, // Only allow active clinics (Boolean status check)
      },
      include: [{
        model: TenantConnection,
        as: "connection"
      }]
    });

    if (!clinic || !clinic.connection) {
      return res.status(404).json({
        success: false,
        message: `Clinic code "${clinicCode}" is invalid, disabled, or does not exist.`,
      });
    }

    // 3. Resolve the physical connection pool for this clinic's DB (async)
    const tenantConnection = await getTenantConnection(clinic.connection.database_name);

    // 4. Attach connection, models, and clinic details to the request object
    req.db = tenantConnection.sequelize;
    req.models = tenantConnection.models;
    req.clinic = clinic;

    // Proceed to next middleware/controller
    next();
  } catch (error) {
    console.error("[TenantMiddleware Error]:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error resolving clinic database connection.",
      error: error.message,
    });
  }
};

module.exports = tenantResolver;
