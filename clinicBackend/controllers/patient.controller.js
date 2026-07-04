const AppError = require("../utils/appError");
const response = require("../utils/response");

/**
 * Controller to manage patients in a clinic
 */

/**
 * Get all patients registered in the clinic (sorted by creation date)
 */
exports.getPatients = async (req, res) => {
  const Patient = req.models.Patient;
  const patients = await Patient.findAll({
    order: [["createdAt", "DESC"]]
  });

  return response.success(res, "Patients retrieved successfully.", patients);
};

/**
 * Add a new patient to the clinic registry/queue
 */
exports.createPatient = async (req, res) => {
  const { name, age, phone, bp, weight, status } = req.body;

  if (!name) {
    throw new AppError("Patient name is required.", 400);
  }

  const Patient = req.models.Patient;
  const newPatient = await Patient.create({
    name,
    age,
    phone,
    bp,
    weight,
    status: status || "Waiting"
  });

  return response.success(res, "Patient registered in queue successfully.", newPatient, 201);
};

/**
 * Update a patient's details or consultation status
 */
exports.updatePatient = async (req, res) => {
  const { id } = req.params;
  const Patient = req.models.Patient;

  const patient = await Patient.findByPk(id);
  if (!patient) {
    throw new AppError(`Patient with ID ${id} not found.`, 404);
  }

  // Update the fields present in the body
  await patient.update(req.body);

  return response.success(res, "Patient updated successfully.", patient);
};
