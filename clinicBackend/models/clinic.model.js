const { DataTypes } = require("sequelize");
const masterSequelize = require("../config/db.config");
const { uuidv7 } = require("../utils/uuidv7");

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
    // type: DataTypes.ENUM("ACTIVE", "SUSPENDED", "INACTIVE", "DELETED"),
    type: DataTypes.BOOLEAN,
    defaultValue: 1,
    // allowNull: false,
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
    type: DataTypes.UUID,
    allowNull: true,
  },
  updated_by: {
    type: DataTypes.UUID,
    allowNull: true,
  }
}, {
  timestamps: true,
  paranoid: true, // Enable Soft Delete via deleted_at
  underscored: true, // Use snake_case in DB
  tableName: "clinics"
});

module.exports = Clinic;
