const { DataTypes } = require("sequelize");

const userSchemaBlueprint = {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  name: {
    type: DataTypes.STRING(255),
    allowNull: false,
  },
  email: {
    type: DataTypes.STRING(255),
    allowNull: false,
    validate: {
      isEmail: true,
    }
  },
  password: {
    type: DataTypes.STRING(255),
    allowNull: false,
  },
  role: {
    // Standard system roles; dynamic/custom RBAC will build on top
    type: DataTypes.ENUM("DOCTOR", "RECEPTIONIST", "PHARMACIST", "NURSE", "ACCOUNTANT", "LAB_TECHNICIAN", "ROOT"),
    allowNull: false,
    defaultValue: "DOCTOR",
  },
  role_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  status: {
    type: DataTypes.ENUM("ACTIVE", "BLOCKED", "DISABLED", "DELETED"),
    defaultValue: "ACTIVE",
    allowNull: false,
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

module.exports = userSchemaBlueprint;
