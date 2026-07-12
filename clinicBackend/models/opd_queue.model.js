const { DataTypes } = require("sequelize");

/**
 * OPD Queue schema for managing waiting flow.
 * Only exists to orchestrate the clinic floor operations.
 */
const opdQueueSchemaBlueprint = {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  visit_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    comment: "Every queue entry belongs strictly to one Visit."
  },
  patient_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  doctor_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  token_number: {
    type: DataTypes.STRING(20),
    allowNull: false,
    comment: "e.g. T-05"
  },
  date: {
    type: DataTypes.DATEONLY,
    allowNull: false,
  },
  status: {
    type: DataTypes.ENUM("WAITING", "CALLED", "IN_ROOM", "COMPLETED", "SKIPPED"),
    defaultValue: "WAITING",
    allowNull: false,
  },
  priority: {
    type: DataTypes.ENUM("NORMAL", "URGENT", "EMERGENCY"),
    defaultValue: "NORMAL",
    allowNull: false,
  },
  added_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
    allowNull: false,
  },
  called_at: {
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

module.exports = opdQueueSchemaBlueprint;
