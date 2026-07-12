const { DataTypes } = require("sequelize");

/**
 * Appointment schema for each clinic's tenant database.
 * Covers both walk-in bookings (by receptionist) and future self-service (by patient app).
 */
const appointmentSchemaBlueprint = {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  patient_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    comment: "Link to registered Patient"
  },
  doctor_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    comment: "Link to Staff User with DOCTOR role"
  },
  appointment_date: {
    type: DataTypes.DATEONLY,
    allowNull: false,
  },
  appointment_time: {
    type: DataTypes.STRING(10),
    allowNull: false,
    comment: "e.g. '09:30'"
  },
  visit_type: {
    type: DataTypes.ENUM("NEW_VISIT", "FOLLOW_UP"),
    defaultValue: "NEW_VISIT",
    allowNull: false,
  },
  status: {
    type: DataTypes.ENUM("SCHEDULED", "CHECKED_IN", "COMPLETED", "CANCELLED", "NO_SHOW"),
    defaultValue: "SCHEDULED",
    allowNull: false,
  },
  notes: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  booked_by: {
    type: DataTypes.INTEGER,
    allowNull: true,
    comment: "Staff user ID who booked the appointment"
  },
  checked_in_at: {
    type: DataTypes.DATE,
    allowNull: true,
    comment: "Timestamp when patient arrived and was moved to OPD Queue"
  },
  created_by: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  updated_by: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
};

module.exports = appointmentSchemaBlueprint;
