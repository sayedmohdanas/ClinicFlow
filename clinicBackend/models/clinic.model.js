const { DataTypes } = require("sequelize");
const masterSequelize = require("../config/db.config");

const Clinic = masterSequelize.define("clinic", {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  name: {
    type: DataTypes.STRING(255),
    allowNull: false,
    validate: {
      notEmpty: true,
    },
  },
  clinic_code: {
    type: DataTypes.STRING(50),
    allowNull: false,
    unique: true,
    validate: {
      notEmpty: true,
      is: /^[a-z0-9-]+$/i, // enforce safe code format
    },
  },
  status: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
    allowNull: false,
  },
  phone: {
    type: DataTypes.STRING(50),
    allowNull: true,
  },
  email: {
    type: DataTypes.STRING(255),
    allowNull: true,
  },
  website: {
    type: DataTypes.STRING(255),
    allowNull: true,
  },
  license_number: {
    type: DataTypes.STRING(100),
    allowNull: true,
  },
  short_name: {
    type: DataTypes.STRING(100),
    allowNull: true,
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  address: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  state: {
    type: DataTypes.STRING(100),
    allowNull: true,
  },
  pincode: {
    type: DataTypes.STRING(20),
    allowNull: true,
  },
  city: {
    type: DataTypes.STRING(100),
    allowNull: true,
  },
  sub_area: {
    type: DataTypes.STRING(100),
    allowNull: true,
  },
  logo: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  login_logo: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  cover_image: {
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
  consultation_fee: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    defaultValue: 500.00,
  },
  invoice_prefix: {
    type: DataTypes.STRING(20),
    allowNull: false,
    defaultValue: "INV-",
  },
  currency: {
    type: DataTypes.STRING(10),
    allowNull: false,
    defaultValue: "INR",
  },
  tax_percentage: {
    type: DataTypes.DECIMAL(5, 2),
    allowNull: false,
    defaultValue: 0.00,
  },
  appointment_duration: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 15,
  },
  working_days: {
    type: DataTypes.JSON,
    allowNull: true,
    defaultValue: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
  },
  working_hours: {
    type: DataTypes.JSON,
    allowNull: true,
    defaultValue: { start: "09:00", end: "18:00" },
  },
  allowed_modules: {
    type: DataTypes.JSON,
    allowNull: true,
    defaultValue: [
      { id: "patients", enabled: true },
      { id: "medical", enabled: true },
      { id: "appointments", enabled: true },
      { id: "billing", enabled: true },
      { id: "pharmacy", enabled: true },
      { id: "laboratory", enabled: true },
      { id: "staff", enabled: true },
      { id: "roles", enabled: true },
      { id: "reports", enabled: true },
      { id: "settings", enabled: true }
    ]
  }
}, {
  timestamps: true,
  paranoid: true, // Enable Soft Delete via deleted_at
  underscored: true, // Use snake_case in DB
  tableName: "clinics"
});

module.exports = Clinic;
