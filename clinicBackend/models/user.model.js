const { DataTypes } = require("sequelize");
const { uuidv7 } = require("../utils/uuidv7");

const userSchemaBlueprint = {
  id: {
    type: DataTypes.UUID,
    defaultValue: () => uuidv7(),
    primaryKey: true,
  },
  name: {
    type: DataTypes.STRING(255),
    allowNull: false,
  },
  email: {
    type: DataTypes.STRING(255),
    allowNull: false,
    unique: true,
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
  status: {
    type: DataTypes.ENUM("ACTIVE", "BLOCKED", "DISABLED", "DELETED"),
    defaultValue: "ACTIVE",
    allowNull: false,
  },
  created_by: {
    type: DataTypes.UUID,
    allowNull: true,
  },
  updated_by: {
    type: DataTypes.UUID,
    allowNull: true,
  }
};

module.exports = userSchemaBlueprint;
