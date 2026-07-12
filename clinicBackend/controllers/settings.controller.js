const AppError = require("../utils/appError");
const response = require("../utils/response");
const Clinic = require("../models/clinic.model"); // from Master DB

/**
 * Controller to handle Master Clinic Settings
 */

/**
 * Get the current clinic settings from Master DB
 */
exports.getClinicSettings = async (req, res) => {
  const clinicCode = req.clinic.clinic_code;
  
  const clinic = await Clinic.findOne({
    where: { clinic_code: clinicCode },
    attributes: { exclude: ['createdAt', 'updatedAt'] }
  });

  if (!clinic) {
    throw new AppError("Clinic settings not found.", 404);
  }

  return response.success(res, "Clinic settings retrieved successfully.", clinic);
};

/**
 * Update the clinic settings in Master DB
 */
exports.updateClinicSettings = async (req, res) => {
  const clinicCode = req.clinic.clinic_code;
  const updates = req.body;

  const clinic = await Clinic.findOne({
    where: { clinic_code: clinicCode }
  });

  if (!clinic) {
    throw new AppError("Clinic settings not found.", 404);
  }

  // Define allowed fields to prevent overwriting sensitive data like status, allowed_modules, etc.
  const allowedFields = [
    "name", "phone", "email", "address", "city", "state", "pincode",
    "logo", "cover_image", "consultation_fee", "invoice_prefix",
    "currency", "tax_percentage", "appointment_duration", 
    "working_days", "working_hours"
  ];

  allowedFields.forEach((field) => {
    if (updates[field] !== undefined) {
      clinic[field] = updates[field];
    }
  });

  clinic.updated_by = req.user.id;
  await clinic.save();

  return response.success(res, "Clinic settings updated successfully.", clinic);
};
