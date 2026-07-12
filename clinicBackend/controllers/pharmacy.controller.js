const response = require("../utils/response");
const AppError = require("../utils/AppError");
const BillingService = require("../services/billing.service");

exports.getPendingPrescriptions = async (req, res) => {
  const { Prescription, Patient, Visit, Medicine } = req.models;

  const prescriptions = await Prescription.findAll({
    where: { status: 'Pending' },
    include: [
      { 
        model: Visit, 
        as: 'visit',
        include: [{ model: Patient, as: 'patient', attributes: ['id', 'name', 'phone'] }]
      },
      { model: Medicine, as: 'medicine', attributes: ['id', 'name', 'dosage', 'price', 'stock'] }
    ],
    order: [['created_at', 'ASC']]
  });

  return response.success(res, "Pending prescriptions fetched successfully", prescriptions);
};

exports.getPrescriptionById = async (req, res) => {
  const { id } = req.params;
  const { Prescription, Patient, Visit, Medicine } = req.models;

  const prescription = await Prescription.findByPk(id, {
    include: [
      { 
        model: Visit, 
        as: 'visit',
        include: [{ model: Patient, as: 'patient' }]
      },
      { model: Medicine, as: 'medicine' }
    ]
  });

  if (!prescription) throw new AppError("Prescription not found", 404);
  return response.success(res, "Prescription fetched successfully", prescription);
};

exports.dispenseMedicines = async (req, res) => {
  // We expect an array of prescription IDs that the pharmacist wants to dispense together for a single patient/visit.
  const { prescription_ids } = req.body;
  if (!prescription_ids || !prescription_ids.length) {
    throw new AppError("Please provide prescription IDs to dispense.", 400);
  }

  const { Prescription, Visit, ClinicBillingSettings } = req.models;

  // Verify they belong to the same visit/patient (to generate one invoice)
  const prescriptions = await Prescription.findAll({
    where: { id: prescription_ids },
    include: [{ model: Visit, as: 'visit' }]
  });

  if (prescriptions.length !== prescription_ids.length) {
    throw new AppError("One or more prescriptions not found.", 404);
  }

  const visitId = prescriptions[0].visit_id;
  const patientId = prescriptions[0].visit ? prescriptions[0].visit.patient_id : null;

  if (prescriptions.some(p => p.visit_id !== visitId)) {
    throw new AppError("Cannot dispense prescriptions from different visits together.", 400);
  }

  const settings = await ClinicBillingSettings.findOne();
  if (!settings || !settings.enable_pharmacy) {
    throw new AppError("Pharmacy module is disabled.", 403);
  }

  const billingService = new BillingService(req.models);
  
  // createPharmacyInvoice handles updating the status to "Dispensed" inside the transaction
  const invoice = await billingService.createPharmacyInvoice(patientId, visitId, prescription_ids, req.user.id);

  return response.success(res, "Medicines dispensed and invoice generated.", { invoice_id: invoice.id }, 201);
};
