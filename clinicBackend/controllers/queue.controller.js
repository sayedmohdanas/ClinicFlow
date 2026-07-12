const AppError = require("../utils/appError");
const response = require("../utils/response");
const BillingService = require("../services/billing.service");

/**
 * Generate an atomic, race-condition-free token for a specific date and doctor.
 */
const generateToken = async (DailyCounter, date, doctor_id) => {
  // Use Sequelize's upsert or findOrCreate followed by an increment
  // Alternatively, use a raw query for atomic RETURNING, but increment works nicely

  const [counter, created] = await DailyCounter.findOrCreate({
    where: { date, doctor_id },
    defaults: { last_token_number: 0 }
  });

  // Atomically increment the token number
  const updatedCounter = await counter.increment('last_token_number', { by: 1 });
  const tokenNumber = updatedCounter.last_token_number;

  return `T-${String(tokenNumber).padStart(2, "0")}`;
};

/**
 * Check-In an existing appointment
 * POST /api/v1/queue/checkin/:appointment_id
 */
exports.checkInAppointment = async (req, res) => {
  const { appointment_id } = req.params;
  const { vitals, chief_complaint, is_emergency, has_previous_reports } = req.body || {};
  const { Appointment, Visit, OPDQueue, DailyCounter, VisitVital } = req.models;

  const appointment = await Appointment.findByPk(appointment_id);
  if (!appointment) throw new AppError("Appointment not found.", 404);
  if (appointment.status === "CHECKED_IN") throw new AppError("Appointment is already checked in.", 400);

  // 1. Mark appointment as CHECKED_IN
  await appointment.update({
    status: "CHECKED_IN",
    checked_in_at: new Date()
  });

  // 2. Create the Visit record
  const visitCount = await Visit.count();
  const visit_number = `VST-${String(visitCount + 1).padStart(5, '0')}`;

  const visit = await Visit.create({
    visit_number,
    patient_id: appointment.patient_id,
    appointment_id: appointment.id,
    doctor_id: appointment.doctor_id,
    visit_date: new Date(),
    visit_type: appointment.visit_type,
    status: "IN_PROGRESS",
    notes: appointment.notes,
    chief_complaint: chief_complaint || null,
    has_previous_reports: has_previous_reports || false,
  });

  // 3. Save Vitals if provided
  if (vitals && Array.isArray(vitals) && vitals.length > 0) {
    const vitalRecords = vitals.map(v => ({
      visit_id: visit.id,
      vital_type_id: v.vital_type_id,
      value: v.value,
      unit: v.unit,
      recorded_at: new Date()
    }));
    await VisitVital.bulkCreate(vitalRecords);
  }

  // Generate Invoice if BEFORE_CONSULTATION
  const { ClinicBillingSettings } = req.models;
  const settings = await ClinicBillingSettings.findOne();
  const billingService = new BillingService(req.models);
  let invoice = null;
  let blockQueue = false;

  if (settings && settings.payment_timing === "BEFORE_CONSULTATION") {
    invoice = await billingService.createConsultationInvoice(visit.id, appointment.patient_id, req.user.id);
    
    // Check if we need to block the queue entry
    // (In V1, assuming admin bypasses are handled via a permissions check. We'll simply follow the setting)
    if (!settings.allow_unpaid_queue && invoice.consultation_fee > 0) {
       blockQueue = true;
    }
  }

  let queueEntry = null;
  if (!blockQueue) {
    // 4. Generate Token & Create Queue Entry
    const today = new Date().toISOString().split('T')[0];
    const token = await generateToken(DailyCounter, today, appointment.doctor_id);

    queueEntry = await OPDQueue.create({
      visit_id: visit.id,
      patient_id: appointment.patient_id,
      doctor_id: appointment.doctor_id,
      date: today,
      token_number: token,
      status: "WAITING",
      priority: is_emergency ? "EMERGENCY" : "NORMAL"
    });
  }

  return response.success(res, blockQueue ? "Patient checked in. Payment required before queue entry." : "Patient checked in successfully.", { visit, queueEntry, invoice, queueBlocked: blockQueue });
};

/**
 * Walk-In Registration (No prior appointment)
 * POST /api/v1/queue/walkin
 */
exports.walkIn = async (req, res) => {
  const { 
    patient_id, doctor_id, visit_type, notes, 
    vitals, chief_complaint, is_emergency, has_previous_reports 
  } = req.body;

  if (!patient_id || !doctor_id) {
    throw new AppError("patient_id and doctor_id are required for walk-in.", 400);
  }

  const { Visit, OPDQueue, DailyCounter, VisitVital } = req.models;

  // 1. Create the Visit record (no appointment_id)
  const visitCount = await Visit.count();
  const visit_number = `VST-${String(visitCount + 1).padStart(5, '0')}`;

  const visit = await Visit.create({
    visit_number,
    patient_id,
    doctor_id,
    visit_date: new Date(),
    visit_type: visit_type || "NEW_VISIT",
    status: "IN_PROGRESS",
    notes,
    chief_complaint: chief_complaint || null,
    has_previous_reports: has_previous_reports || false,
  });

  // 2. Save Vitals if provided
  if (vitals && Array.isArray(vitals) && vitals.length > 0) {
    const vitalRecords = vitals.map(v => ({
      visit_id: visit.id,
      vital_type_id: v.vital_type_id,
      value: v.value,
      unit: v.unit,
      recorded_at: new Date()
    }));
    await VisitVital.bulkCreate(vitalRecords);
  }

  // Generate Invoice if BEFORE_CONSULTATION
  const { ClinicBillingSettings } = req.models;
  const settings = await ClinicBillingSettings.findOne();
  const billingService = new BillingService(req.models);
  let invoice = null;
  let blockQueue = false;

  if (settings && settings.payment_timing === "BEFORE_CONSULTATION") {
    invoice = await billingService.createConsultationInvoice(visit.id, patient_id, req.user.id);
    if (!settings.allow_unpaid_queue && invoice.consultation_fee > 0) {
      blockQueue = true;
    }
  }

  let queueEntry = null;
  if (!blockQueue) {
    // 3. Generate Token
    const today = new Date().toISOString().split('T')[0];
    const token = await generateToken(DailyCounter, today, doctor_id);

    // 4. Create Queue Entry
    queueEntry = await OPDQueue.create({
      visit_id: visit.id,
      patient_id,
      doctor_id,
      date: today,
      token_number: token,
      status: "WAITING",
      priority: is_emergency ? "EMERGENCY" : "NORMAL"
    });
  }

  return response.success(res, blockQueue ? "Patient registered. Payment required before queue entry." : "Walk-in registered successfully.", { visit, queueEntry, invoice, queueBlocked: blockQueue });
};

exports.getReceptionVitals = async (req, res) => {
  const { VitalType } = req.models;
  const vitals = await VitalType.findAll({
    where: { is_reception_vital: true },
    order: [['name', 'ASC']]
  });
  return response.success(res, "Reception vitals retrieved successfully.", vitals);
};

exports.getQueue = async (req, res) => {
  const { OPDQueue, Visit, Patient, User } = req.models;
  const today = new Date().toISOString().split('T')[0];

  const queue = await OPDQueue.findAll({
    where: { date: today },
    include: [{
      model: Visit,
      as: 'visit',
      include: [
        { model: Patient, as: 'patient', attributes: ['id', 'name', 'phone', 'date_of_birth', 'gender'] },
        { model: User, as: 'doctor', attributes: ['id', 'name'] }
      ]
    }],
    order: [['created_at', 'ASC']]
  });

  return response.success(res, "Queue retrieved successfully.", queue);
};

/**
 * Update Queue Status (Call, In Room, Completed, Skipped)
 * PUT /api/v1/queue/:id/status
 */
exports.updateQueueStatus = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  const { OPDQueue, Visit, Appointment } = req.models;

  const queueEntry = await OPDQueue.findByPk(id, { include: [{ model: Visit, as: 'visit' }] });
  if (!queueEntry) throw new AppError("Queue entry not found", 404);

  const updateData = { status };
  if (status === 'CALLED') updateData.called_at = new Date();

  await queueEntry.update(updateData);

  if (status === 'COMPLETED' && queueEntry.visit) {
    await queueEntry.visit.update({ status: 'COMPLETED', completed_at: new Date() });

    if (queueEntry.visit.appointment_id) {
      const appointment = await Appointment.findByPk(queueEntry.visit.appointment_id);
      if (appointment) {
        await appointment.update({ status: 'COMPLETED' });
      }
    }
  }

  return response.success(res, "Queue status updated.", queueEntry);
};
