const { DataTypes } = require("sequelize");

const receiptSchemaBlueprint = {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  patient_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  payment_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  invoice_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  receipt_number: {
    type: DataTypes.STRING(100),
    allowNull: false,
    unique: true,
  },
  receipt_type: {
    type: DataTypes.ENUM("CONSULTATION", "PHARMACY", "LAB"),
    allowNull: false,
  },
  generated_at: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW,
  },
  generated_by: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  print_count: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
  },
  last_printed_at: {
    type: DataTypes.DATE,
    allowNull: true,
  },
};

module.exports = receiptSchemaBlueprint;
