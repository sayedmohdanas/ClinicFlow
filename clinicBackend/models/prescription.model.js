const { DataTypes } = require("sequelize");

const prescriptionSchemaBlueprint = {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  visit_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  medicine_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  quantity: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 1,
  },
  dosage: {
    type: DataTypes.STRING(100),
    allowNull: true,
  },
  frequency: {
    type: DataTypes.STRING(100),
    allowNull: true,
  },
  duration: {
    type: DataTypes.STRING(100),
    allowNull: true,
  },
  instructions: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  status: {
    type: DataTypes.ENUM("PENDING", "PARTIALLY_DISPENSED", "DISPENSED"),
    defaultValue: "PENDING",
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

module.exports = prescriptionSchemaBlueprint;
