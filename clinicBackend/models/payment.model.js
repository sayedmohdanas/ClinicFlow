const { DataTypes } = require("sequelize");

const paymentSchemaBlueprint = {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  invoice_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  amount: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
  },
  payment_method_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  payment_status: {
    type: DataTypes.ENUM("SUCCESS", "FAILED", "REFUNDED", "CANCELLED"),
    allowNull: false,
    defaultValue: "SUCCESS",
  },
  payment_date: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW,
  },
  reference_number: {
    type: DataTypes.STRING(255),
    allowNull: true,
  },
  refund_reason: {
    type: DataTypes.STRING(255),
    allowNull: true,
  },
  received_by: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  notes: {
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
  },
};

module.exports = paymentSchemaBlueprint;
