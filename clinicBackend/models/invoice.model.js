const { DataTypes } = require("sequelize");

const invoiceSchemaBlueprint = {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  invoice_number: {
    type: DataTypes.STRING(100),
    allowNull: false,
    unique: true,
  },
  patient_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  visit_id: {
    type: DataTypes.INTEGER,
    allowNull: true, // Nullable, groups invoices under a single patient encounter
  },
  invoice_type: {
    type: DataTypes.ENUM("CONSULTATION", "PHARMACY", "LAB"),
    allowNull: false,
  },
  source_module: {
    type: DataTypes.ENUM("CONSULTATION", "PHARMACY", "LAB", "PROCEDURE", "VACCINATION", "IPD", "OTHER"),
    allowNull: false,
  },
  status: {
    type: DataTypes.ENUM("DRAFT", "PENDING", "PARTIALLY_PAID", "PAID", "CANCELLED", "REFUNDED"),
    allowNull: false,
    defaultValue: "PENDING",
  },
  invoice_date: {
    type: DataTypes.DATEONLY,
    allowNull: false,
  },
  due_date: {
    type: DataTypes.DATEONLY,
    allowNull: true,
  },
  // Fee Calculation Audit
  consultation_fee_policy: {
    type: DataTypes.ENUM("FIXED", "FOLLOW_UP_POLICY", "CUSTOM"),
    allowNull: true,
  },
  calculated_fee: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: true,
  },
  consultation_fee: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: true,
  },
  // Totals
  subtotal: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    defaultValue: 0.00,
  },
  discount_amount: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    defaultValue: 0.00,
  },
  discount_reason: {
    type: DataTypes.STRING(255),
    allowNull: true,
  },
  tax_amount: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    defaultValue: 0.00,
  },
  grand_total: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    defaultValue: 0.00,
  },
  paid_amount: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    defaultValue: 0.00,
  },
  balance_amount: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    defaultValue: 0.00,
  },
  notes: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  // Audit fields
  created_by: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  updated_by: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
};

module.exports = invoiceSchemaBlueprint;
