const bcrypt = require("bcryptjs");
const AppError = require("../utils/appError");
const response = require("../utils/response");

/**
 * Controller to manage patients in a clinic
 */

/** Generate a unique patient code like PAT-00042 */
const generatePatientCode = async (Patient) => {
  const count = await Patient.count();
  const num = String(count + 1).padStart(5, "0");
  return `PAT-${num}`;
};

/** Generate a random alphanumeric password */
const generateTempPassword = () => {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789";
  let pwd = "";
  for (let i = 0; i < 8; i++) pwd += chars[Math.floor(Math.random() * chars.length)];
  return pwd;
};

const { Op } = require("sequelize");

/**
 * Get all patients registered in the clinic (sorted by creation date)
 * Supports search via ?q= (matches name, phone, or patient_code)
 */
exports.getPatients = async (req, res) => {
  const Patient = req.models.Patient;
  const { q } = req.query;

  const whereClause = {};
  if (q) {
    whereClause[Op.or] = [
      { name: { [Op.iLike]: `%${q}%` } },
      { phone: { [Op.iLike]: `%${q}%` } },
      { patient_code: { [Op.iLike]: `%${q}%` } }
    ];
  }

  const { PatientMedicalSummary } = req.models;

  const patients = await Patient.findAll({
    where: whereClause,
    attributes: { exclude: ["password_hash"] },
    include: [{ model: PatientMedicalSummary, as: "medical_summary" }],
    order: [["createdAt", "DESC"]]
  });

  return response.success(res, "Patients retrieved successfully.", patients);
};

exports.getPatientById = async (req, res) => {
  const { id } = req.params;
  const { Patient, PatientMedicalSummary } = req.models;

  const patient = await Patient.findByPk(id, {
    attributes: { exclude: ["password_hash"] },
    include: [{ model: PatientMedicalSummary, as: "medical_summary" }]
  });

  if (!patient) {
    throw new AppError(`Patient with ID ${id} not found.`, 404);
  }

  return response.success(res, "Patient retrieved successfully.", patient);
};

/**
 * Add a new patient to the clinic registry
 * Generates a unique patient_code and a temporary password for the future patient app
 */
exports.createPatient = async (req, res) => {
  const { name, age, dob, gender, phone, email, address, blood_group } = req.body;

  if (!name) {
    throw new AppError("Patient name is required.", 400);
  }

  const Patient = req.models.Patient;

  // Removed duplicate phone check to allow family members to share the same phone number.

  // Calculate Date of Birth if age is provided instead of DOB
  let date_of_birth = dob;
  if (!date_of_birth && age) {
    const currentYear = new Date().getFullYear();
    date_of_birth = `${currentYear - parseInt(age, 10)}-01-01`;
  }

  // Generate unique patient code
  const patient_code = await generatePatientCode(Patient);

  // Generate & hash a temporary password
  const temp_password = generateTempPassword();
  const password_hash = await bcrypt.hash(temp_password, 10);

  const newPatient = await Patient.create({
    patient_code,
    name,
    date_of_birth,
    gender,
    phone,
    email,
    password_hash,
    address,
    blood_group
  });

  // Return all fields including temp_password (only shown once, at creation)
  const patientData = newPatient.toJSON();
  delete patientData.password_hash;

  return response.success(res, "Patient registered successfully.", {
    ...patientData,
    temp_password, // Staff should share this with the patient for future app login
  }, 201);
};

/**
 * Update a patient's details or consultation status
 */
exports.updatePatient = async (req, res) => {
  const { id } = req.params;
  const { Patient, PatientMedicalSummary } = req.models;

  const patient = await Patient.findByPk(id, {
    include: [{ model: PatientMedicalSummary, as: "medical_summary" }]
  });
  
  if (!patient) {
    throw new AppError(`Patient with ID ${id} not found.`, 404);
  }

  // Prevent overwriting password_hash via update
  const { medical_summary, ...patientUpdateData } = req.body;
  delete patientUpdateData.password_hash;
  delete patientUpdateData.patient_code;

  await patient.update(patientUpdateData);

  // Upsert medical summary if provided
  if (medical_summary) {
    if (patient.medical_summary) {
      await patient.medical_summary.update(medical_summary);
    } else {
      await PatientMedicalSummary.create({
        ...medical_summary,
        patient_id: patient.id
      });
    }
  }

  // Reload to get fresh joined data
  const updatedPatient = await Patient.findByPk(id, {
    include: [{ model: PatientMedicalSummary, as: "medical_summary" }]
  });

  const patientData = updatedPatient.toJSON();
  delete patientData.password_hash;

  return response.success(res, "Patient updated successfully.", patientData);
};

