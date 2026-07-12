const { DataTypes } = require("sequelize");

const visitLabOrderSchemaBlueprint = {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  visit_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  patient_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  doctor_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  lab_test_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  status: {
    type: DataTypes.ENUM("REQUESTED", "ACCEPTED", "SAMPLE_COLLECTED", "IN_PROGRESS", "REPORT_UPLOADED", "COMPLETED", "CANCELLED"),
    defaultValue: "REQUESTED",
    allowNull: false,
  },
  report_file: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  report_uploaded_by: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  report_uploaded_at: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  remarks: {
    type: DataTypes.TEXT,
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

module.exports = visitLabOrderSchemaBlueprint;
