const { DataTypes } = require("sequelize");

/**
 * Patient Medical Summary schema for each clinic's tenant database.
 * Stores permanent clinical history like allergies and chronic conditions.
 */
const patientMedicalSummarySchemaBlueprint = {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  patient_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  blood_group: {
    type: DataTypes.STRING(10),
    allowNull: true,
  },
  chronic_conditions: {
    type: DataTypes.JSONB,
    allowNull: true,
    defaultValue: [],
    comment: 'e.g. ["Diabetes Type 2", "Hypertension"]'
  },
  drug_allergies: {
    type: DataTypes.JSONB,
    allowNull: true,
    defaultValue: [],
  },
  food_allergies: {
    type: DataTypes.JSONB,
    allowNull: true,
    defaultValue: [],
  },
  past_surgeries: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  family_history: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  updated_by: {
    type: DataTypes.INTEGER,
    allowNull: true,
  }
};

module.exports = patientMedicalSummarySchemaBlueprint;
