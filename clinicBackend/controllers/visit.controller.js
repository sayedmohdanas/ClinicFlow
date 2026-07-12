const AppError = require("../utils/appError");
const response = require("../utils/response");
const { Op } = require("sequelize");

/**
 * Get all consultations (History)
 * GET /api/v1/clinic/visits
 */
exports.getAllConsultations = async (req, res) => {
  const { Visit, Patient, Prescription, Medicine } = req.models;
  
  // We want to fetch all completed consultations for the history view
  const visits = await Visit.findAll({
    where: {
      status: 'COMPLETED'
    },
    order: [['visit_date', 'DESC']],
    include: [
      { model: Patient, as: 'patient', attributes: ['id', 'name', 'phone', 'gender', 'date_of_birth'] },
      { model: Prescription, as: 'prescriptions', include: [{ model: Medicine, as: 'medicine', attributes: ['name'] }] }
    ]
  });

  return response.success(res, "Consultation history fetched successfully.", visits);
};

/**
 * Get Diagnoses Analytics
 * GET /api/v1/clinic/visits/analytics/diagnoses
 */
exports.getDiagnosesAnalytics = async (req, res) => {
  const { Visit } = req.models;
  const sequelize = Visit.sequelize;
  const { startDate, endDate } = req.query;

  const whereClause = {
    status: 'COMPLETED',
    diagnosis: { [Op.not]: null, [Op.ne]: '' }
  };

  if (startDate && endDate) {
    whereClause.visit_date = {
      [Op.between]: [startDate, endDate]
    };
  } else if (startDate) {
    whereClause.visit_date = { [Op.gte]: startDate };
  } else if (endDate) {
    whereClause.visit_date = { [Op.lte]: endDate };
  }

  const diagnoses = await Visit.findAll({
    where: whereClause,
    attributes: [
      'diagnosis',
      [sequelize.fn('COUNT', sequelize.col('id')), 'visit_count'],
      [sequelize.fn('COUNT', sequelize.fn('DISTINCT', sequelize.col('patient_id'))), 'patient_count']
    ],
    group: ['diagnosis'],
    order: [[sequelize.literal('visit_count'), 'DESC']]
  });

  return response.success(res, "Diagnoses analytics fetched successfully.", diagnoses);
};

/**
 * Get all required data for the Consultation Workspace in a single request.
 * GET /api/v1/clinic/visits/workspace/:visitId
 */
exports.getWorkspaceData = async (req, res) => {
  const { visitId } = req.params;
  const { 
    Visit, Patient, PatientMedicalSummary, Prescription, Medicine, 
    VisitVital, VitalType, VisitLabOrder, LabTestMaster, VisitProcedure, ProcedureMaster
  } = req.models;

  // 1. Fetch current visit
  const currentVisit = await Visit.findByPk(visitId, {
    include: [
      { 
        model: Patient, 
        as: 'patient',
        include: [{ model: PatientMedicalSummary, as: 'medical_summary' }]
      },
      { model: VisitVital, as: 'vitals', include: [{ model: VitalType, as: 'vital_type' }] },
      { model: Prescription, as: 'prescriptions', include: [{ model: Medicine, as: 'medicine' }] },
      { model: VisitLabOrder, as: 'lab_tests', include: [{ model: LabTestMaster, as: 'lab_test' }] },
      { model: VisitProcedure, as: 'procedures', include: [{ model: ProcedureMaster, as: 'procedure' }] }
    ]
  });

  if (!currentVisit) throw new AppError("Visit not found.", 404);

  const patientId = currentVisit.patient_id;

  // 2. Fetch last 5 visits for this patient (excluding current one)
  const previousVisits = await Visit.findAll({
    where: { 
      patient_id: patientId,
      id: { [Op.ne]: visitId },
      status: 'COMPLETED'
    },
    order: [['visit_date', 'DESC']],
    limit: 5,
    include: [
      { model: VisitVital, as: 'vitals', include: [{ model: VitalType, as: 'vital_type' }] },
      { model: Prescription, as: 'prescriptions', include: [{ model: Medicine, as: 'medicine' }] },
      { model: VisitLabOrder, as: 'lab_tests', include: [{ model: LabTestMaster, as: 'lab_test' }] }
    ]
  });

  // 3. Extract dynamic health snapshot data from previous visits (Trends)
  const vitalsHistory = {};
  const previousDiagnoses = [];
  const currentMedicines = [];

  previousVisits.forEach(visit => {
    if (visit.diagnosis) {
      previousDiagnoses.push({ date: visit.visit_date, diagnosis: visit.diagnosis });
    }
    
    visit.vitals.forEach(v => {
      const vName = v.vital_type.name;
      if (!vitalsHistory[vName]) vitalsHistory[vName] = [];
      vitalsHistory[vName].push({ date: visit.visit_date, value: v.value, unit: v.unit });
    });

    visit.prescriptions.forEach(p => {
      if (p.status === "Dispensed" || p.status === "Pending") {
        currentMedicines.push({
          date: visit.visit_date,
          medicine: p.medicine.name,
          dosage: p.dosage,
          frequency: p.frequency,
          duration: p.duration
        });
      }
    });
  });

  // Also fetch all available VitalTypes, LabTests, Procedures for dropdowns
  const availableVitals = await VitalType.findAll();
  const availableLabs = await LabTestMaster.findAll({ where: { active: true }, order: [['display_order', 'ASC'], ['name', 'ASC']] });
  const availableProcedures = await ProcedureMaster.findAll({ where: { active: true }, order: [['display_order', 'ASC'], ['name', 'ASC']] });
  const availableMedicines = await Medicine.findAll({ where: { active: true }, order: [['display_order', 'ASC'], ['name', 'ASC']] });

  const { ClinicBillingSettings } = req.models;
  const clinicSettings = await ClinicBillingSettings.findOne();

  return response.success(res, "Workspace data retrieved successfully", {
    currentVisit,
    previousVisits,
    vitalsHistory,
    previousDiagnoses,
    currentMedicines,
    masterData: {
      vitals: availableVitals,
      labs: availableLabs,
      procedures: availableProcedures,
      medicines: availableMedicines
    },
    clinicSettings
  });
};

/**
 * Save Consultation Draft
 * PUT /api/v1/clinic/visits/:visitId
 */
exports.saveDraft = async (req, res) => {
  const { visitId } = req.params;
  const { chief_complaint, diagnosis, clinical_notes, follow_up_date, follow_up_notes } = req.body;
  const { Visit } = req.models;

  const visit = await Visit.findByPk(visitId);
  if (!visit) throw new AppError("Visit not found.", 404);

  // FUTURE: Implement "Edit Completed Consultation" RBAC permission check here and create Audit Log if true
  if (visit.status === 'COMPLETED') {
    throw new AppError("Completed consultations cannot be modified. They are read-only.", 403);
  }

  await visit.update({
    chief_complaint,
    diagnosis,
    clinical_notes,
    follow_up_date: follow_up_date || null,
    follow_up_notes
  });

  return response.success(res, "Draft saved successfully", visit);
};

/**
 * Complete Visit
 * POST /api/v1/clinic/visits/:visitId/complete
 */
exports.completeVisit = async (req, res) => {
  const { visitId } = req.params;
  const { 
    chief_complaint, diagnosis, clinical_notes, follow_up_date, follow_up_notes,
    vitals, prescriptions, lab_tests, procedures, generate_invoice 
  } = req.body;

  const { 
    Visit, OPDQueue, Appointment, VisitVital, Prescription, VisitLabOrder, VisitProcedure, Invoice, InvoiceItem 
  } = req.models;

  const visit = await Visit.findByPk(visitId);
  if (!visit) throw new AppError("Visit not found.", 404);

  if (visit.status === 'COMPLETED') {
    throw new AppError("This consultation has already been completed.", 403);
  }

  // 1. Update Visit details
  await visit.update({
    chief_complaint,
    diagnosis,
    clinical_notes,
    follow_up_date: follow_up_date || null,
    follow_up_notes,
    status: 'COMPLETED',
    completed_at: new Date()
  });

  // 2. Save Vitals
  if (vitals && vitals.length > 0) {
    // Destroy existing vitals for this visit to avoid duplicates if re-saving
    await VisitVital.destroy({ where: { visit_id: visitId } });
    const vitalsData = vitals.map(v => ({
      visit_id: visitId,
      vital_type_id: v.vital_type_id,
      value: v.value,
      unit: v.unit,
      created_by: req.user.id
    }));
    await VisitVital.bulkCreate(vitalsData);
  }

  // 3. Save Prescriptions
  if (prescriptions && prescriptions.length > 0) {
    await Prescription.destroy({ where: { visit_id: visitId } });
    const rxData = prescriptions.map(p => ({
      visit_id: visitId,
      medicine_id: p.medicine_id,
      quantity: p.quantity || 1,
      dosage: p.dosage,
      frequency: p.frequency,
      duration: p.duration,
      instructions: p.instructions,
      status: 'Pending',
      created_by: req.user.id
    }));
    await Prescription.bulkCreate(rxData);
  }

  // 4. Save Lab Tests
  if (lab_tests && lab_tests.length > 0) {
    await VisitLabOrder.destroy({ where: { visit_id: visitId } });
    const labData = lab_tests.map(l => {
      return {
        visit_id: visitId,
        patient_id: visit.patient_id,
        doctor_id: visit.doctor_id,
        lab_test_id: l.lab_test_id,
        status: 'REQUESTED',
        remarks: l.remarks,
        created_by: req.user.id
      };
    });
    await VisitLabOrder.bulkCreate(labData);
  }

  // 5. Save Procedures
  if (procedures && procedures.length > 0) {
    await VisitProcedure.destroy({ where: { visit_id: visitId } });
    const procData = procedures.map(p => ({
      visit_id: visitId,
      procedure_id: p.procedure_id,
      status: 'COMPLETED', // usually done during visit
      remarks: p.remarks,
      created_by: req.user.id
    }));
    await VisitProcedure.bulkCreate(procData);
  }

  // 6. Update OPD Queue and Appointment
  const queueEntry = await OPDQueue.findOne({ where: { visit_id: visitId } });
  if (queueEntry) {
    await queueEntry.update({ status: 'COMPLETED' });
  }

  if (visit.appointment_id) {
    const appointment = await Appointment.findByPk(visit.appointment_id);
    if (appointment) {
      await appointment.update({ status: 'COMPLETED' });
    }
  }

  // 7. Legacy optional invoice generation removed. 
  // Invoices are now exclusively generated via BillingService.

  return response.success(res, "Visit completed successfully.", { visit });
};
