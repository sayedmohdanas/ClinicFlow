const { DataTypes } = require("sequelize");

const clinicBillingSettingsSchemaBlueprint = {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  // Consultation
  default_consultation_fee: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    defaultValue: 0.00,
  },
  follow_up_enabled: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false,
  },
  follow_up_days: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
  },
  follow_up_fee_type: {
    type: DataTypes.ENUM("FREE", "FIXED_AMOUNT", "PERCENT_DISCOUNT", "FULL_FEE"),
    allowNull: false,
    defaultValue: "FREE",
  },
  follow_up_fee_value: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    defaultValue: 0.00,
  },
  // Payment
  payment_timing: {
    type: DataTypes.ENUM("BEFORE_CONSULTATION", "AFTER_CONSULTATION"),
    allowNull: false,
    defaultValue: "AFTER_CONSULTATION",
  },
  allow_unpaid_queue: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: true,
  },
  currency: {
    type: DataTypes.STRING(10),
    allowNull: false,
    defaultValue: "INR",
  },
  // Invoice
  invoice_prefix: {
    type: DataTypes.STRING(10),
    allowNull: false,
    defaultValue: "OPD",
  },
  receipt_prefix: {
    type: DataTypes.STRING(10),
    allowNull: false,
    defaultValue: "RCP",
  },
  tax_percentage: {
    type: DataTypes.DECIMAL(5, 2),
    allowNull: false,
    defaultValue: 0.00,
  },
  // Pharmacy
  enable_pharmacy: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: true,
  },
  medicine_billing: {
    type: DataTypes.ENUM("AUTOMATIC", "PRESCRIPTION_ONLY"),
    allowNull: false,
    defaultValue: "PRESCRIPTION_ONLY",
  },
  // Lab
  lab_queue_days: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 7,
  },
};

module.exports = clinicBillingSettingsSchemaBlueprint;
