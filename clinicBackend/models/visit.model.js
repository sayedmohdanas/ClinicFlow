const { DataTypes } = require("sequelize");

/**
 * Visit (Encounter) schema for each clinic's tenant database.
 * The central hub for all clinical data (vitals, diagnosis, notes).
 */
const visitSchemaBlueprint = {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  visit_number: {
    type: DataTypes.STRING(50),
    allowNull: false,
    comment: "Unique identifier like VST-0001"
  },
  patient_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  appointment_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
    comment: "Nullable. Walk-ins will not have an appointment."
  },
  doctor_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  visit_date: {
    type: DataTypes.DATEONLY,
    allowNull: false,
  },
  visit_type: {
    type: DataTypes.ENUM("NEW_VISIT", "FOLLOW_UP", "REVIEW", "EMERGENCY"),
    defaultValue: "NEW_VISIT",
    allowNull: false,
  },
  payment_status: {
    type: DataTypes.ENUM("NOT_REQUIRED", "PENDING", "PARTIALLY_PAID", "PAID", "REFUNDED"),
    defaultValue: "PENDING",
    allowNull: false,
  },
  status: {
    type: DataTypes.ENUM("IN_PROGRESS", "COMPLETED", "CANCELLED"),
    defaultValue: "IN_PROGRESS",
    allowNull: false,
  },
  // Note: Vitals are now strictly handled via VisitVital model
  has_previous_reports: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  },
  // Clinical Notes
  chief_complaint: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  history: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  diagnosis: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  clinical_notes: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  // Follow up
  follow_up_date: {
    type: DataTypes.DATEONLY,
    allowNull: true,
  },
  follow_up_notes: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  // Timestamps
  started_at: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  completed_at: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  created_by: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  updated_by: {
    type: DataTypes.INTEGER,
    allowNull: true,
  }
};

module.exports = visitSchemaBlueprint;
