const AppError = require("../utils/appError");
const response = require("../utils/response");

/**
 * GET /appointments
 * List appointments (optionally filter by date and/or status)
 */
exports.getAppointments = async (req, res) => {
  const { Appointment, Patient, User } = req.models;
  const { date, status } = req.query;

  const where = {};
  if (date) where.appointment_date = date;
  if (status) where.status = status;

  const appointments = await Appointment.findAll({
    where,
    include: [
      { model: Patient, as: 'patient', attributes: ['id', 'name', 'phone', 'gender', 'date_of_birth'] },
      { model: User, as: 'doctor', attributes: ['id', 'name'] }
    ],
    order: [["appointment_date", "ASC"], ["appointment_time", "ASC"]],
  });

  return response.success(res, "Appointments retrieved successfully.", appointments);
};

/**
 * POST /appointments
 * Create a new future appointment
 */
exports.createAppointment = async (req, res) => {
  const {
    patient_id, doctor_id, appointment_date, appointment_time,
    visit_type, notes
  } = req.body;

  if (!patient_id) throw new AppError("patient_id is required.", 400);
  if (!doctor_id) throw new AppError("doctor_id is required.", 400);
  if (!appointment_date || !appointment_time) throw new AppError("Appointment date and time are required.", 400);

  const { Appointment, Patient, User } = req.models;

  // Validate patient and doctor exist
  const patient = await Patient.findByPk(patient_id);
  if (!patient) throw new AppError("Patient not found.", 404);

  const doctor = await User.findByPk(doctor_id);
  if (!doctor) throw new AppError("Doctor not found.", 404);

  // Check for duplicate booking slot for the same doctor
  const existing = await Appointment.findOne({
    where: { doctor_id, appointment_date, appointment_time, status: ['SCHEDULED', 'CHECKED_IN'] }
  });
  
  if (existing) {
    throw new AppError("Doctor is already booked for this slot.", 409);
  }

  const appointment = await Appointment.create({
    patient_id,
    doctor_id,
    appointment_date,
    appointment_time,
    visit_type: visit_type || "NEW_VISIT",
    status: "SCHEDULED",
    notes,
    booked_by: req.user?.id || null,
  });

  return response.success(res, "Appointment created successfully.", appointment, 201);
};

/**
 * PUT /appointments/:id
 * Update appointment details
 */
exports.updateAppointment = async (req, res) => {
  const { id } = req.params;
  const Appointment = req.models.Appointment;

  const appointment = await Appointment.findByPk(id);
  if (!appointment) throw new AppError(`Appointment ${id} not found.`, 404);

  const updateData = { ...req.body };
  // Prevent overwriting system-managed fields
  delete updateData.status;
  delete updateData.booked_by;
  delete updateData.checked_in_at;

  updateData.updated_by = req.user?.id || null;
  await appointment.update(updateData);

  return response.success(res, "Appointment updated successfully.", appointment);
};

/**
 * PUT /appointments/:id/cancel
 * Cancel an appointment
 */
exports.cancelAppointment = async (req, res) => {
  const { id } = req.params;
  const Appointment = req.models.Appointment;

  const appointment = await Appointment.findByPk(id);
  if (!appointment) throw new AppError(`Appointment ${id} not found.`, 404);
  if (["CHECKED_IN", "COMPLETED"].includes(appointment.status)) {
    throw new AppError("Cannot cancel an appointment that is already checked in or completed.", 400);
  }

  await appointment.update({ status: "CANCELLED", updated_by: req.user?.id || null });

  return response.success(res, "Appointment cancelled.", appointment);
};
