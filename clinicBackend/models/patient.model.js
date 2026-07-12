const { DataTypes } = require("sequelize");

const patientSchemaBlueprint = {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  patient_code: {
    type: DataTypes.STRING(20),
    allowNull: true,
    comment: "Unique patient ID for future patient app login (e.g. PAT-00001)"
  },
  name: {
    type: DataTypes.STRING(255),
    allowNull: false,
  },
  date_of_birth: {
    type: DataTypes.DATEONLY,
    allowNull: true,
  },
  gender: {
    type: DataTypes.ENUM("Male", "Female", "Other"),
    allowNull: true,
  },
  phone: {
    type: DataTypes.STRING(50),
    allowNull: true,
  },
  email: {
    type: DataTypes.STRING(255),
    allowNull: true,
    comment: "Patient email for future patient app login"
  },
  password_hash: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: "Bcrypt hash of auto-generated password for future patient app login"
  },
  address: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  aadhaar: {
    type: DataTypes.STRING(20),
    allowNull: true,
  },
  guardian_name: {
    type: DataTypes.STRING(255),
    allowNull: true,
  },
  guardian_relation: {
    type: DataTypes.STRING(50),
    allowNull: true,
  },
  guardian_phone: {
    type: DataTypes.STRING(50),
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

module.exports = patientSchemaBlueprint;

