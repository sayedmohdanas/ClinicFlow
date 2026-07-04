const AppError = require("../utils/appError");
const response = require("../utils/response");

/**
 * Controller to manage patient prescriptions
 */

/**
 * Get all prescriptions (includes patient and medicine relationships)
 */
exports.getPrescriptions = async (req, res) => {
  const { Prescription, Patient, Medicine } = req.models;

  const prescriptions = await Prescription.findAll({
    include: [
      { model: Patient, as: "patient", attributes: ["id", "name", "phone"] },
      { model: Medicine, as: "medicine", attributes: ["id", "name", "dosage", "price"] }
    ],
    order: [["createdAt", "DESC"]]
  });

  return response.success(res, "Prescriptions retrieved successfully.", prescriptions);
};

/**
 * Write a new prescription for a patient (Doctor only)
 */
exports.createPrescription = async (req, res) => {
  const { patient_id, medicine_id, quantity } = req.body;

  if (!patient_id || !medicine_id || !quantity) {
    throw new AppError("patient_id, medicine_id, and quantity are required.", 400);
  }

  const { Prescription, Patient, Medicine } = req.models;

  // Verify patient and medicine exist
  const patient = await Patient.findByPk(patient_id);
  if (!patient) throw new AppError("Patient not found.", 404);

  const medicine = await Medicine.findByPk(medicine_id);
  if (!medicine) throw new AppError("Medicine not found.", 404);

  const newPrescription = await Prescription.create({
    patient_id,
    medicine_id,
    quantity,
    status: "Pending"
  });

  return response.success(res, "Prescription created successfully.", newPrescription, 201);
};

/**
 * Dispense a prescription and adjust stock inventory (Pharmacist/Doctor)
 */
exports.dispensePrescription = async (req, res) => {
  const { id } = req.params;
  const { Prescription, Medicine } = req.models;

  // Use a transaction to ensure database integrity
  const transaction = await req.db.transaction();

  try {
    const prescription = await Prescription.findByPk(id, { transaction });
    if (!prescription) {
      throw new AppError("Prescription not found.", 404);
    }

    if (prescription.status === "Dispensed") {
      throw new AppError("Prescription has already been dispensed.", 400);
    }

    const medicine = await Medicine.findByPk(prescription.medicine_id, { transaction });
    if (!medicine) {
      throw new AppError("Prescribed medicine not found in inventory.", 404);
    }

    if (medicine.stock < prescription.quantity) {
      throw new AppError(`Insufficient medicine stock. Available: ${medicine.stock}, Prescribed: ${prescription.quantity}`, 400);
    }

    // Decrement stock and update prescription status
    await medicine.update({ stock: medicine.stock - prescription.quantity }, { transaction });
    await prescription.update({ status: "Dispensed" }, { transaction });

    // Commit changes
    await transaction.commit();

    return response.success(res, "Prescription dispensed and stock updated successfully.", {
      prescription,
      remainingStock: medicine.stock
    });
  } catch (error) {
    // Rollback changes on error
    await transaction.rollback();
    throw error;
  }
};
