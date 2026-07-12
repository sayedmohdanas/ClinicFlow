const { DataTypes } = require("sequelize");

/**
 * Patient Document schema for storing uploaded lab reports and documents.
 */
const patientDocumentSchemaBlueprint = {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  patient_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  uploaded_by: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  document_name: {
    type: DataTypes.STRING(255),
    allowNull: false,
  },
  document_type: {
    type: DataTypes.ENUM("Blood Test", "Urine Test", "X-Ray", "ECG", "CT Scan", "MRI", "Ultrasound", "Prescription", "Referral Letter", "Other"),
    allowNull: false,
    defaultValue: "Other"
  },
  document_date: {
    type: DataTypes.DATEONLY,
    allowNull: true,
  },
  notes: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  file_name: {
    type: DataTypes.STRING(255),
    allowNull: false,
  },
  file_url: {
    type: DataTypes.STRING(500),
    allowNull: false,
  },
  mime_type: {
    type: DataTypes.STRING(100),
    allowNull: true,
  },
  file_size: {
    type: DataTypes.INTEGER,
    allowNull: true,
  }
};

module.exports = patientDocumentSchemaBlueprint;
