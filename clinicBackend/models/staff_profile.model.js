const { DataTypes } = require("sequelize");

const staffProfileSchemaBlueprint = {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  user_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    comment: "Link to the primary User account",
  },
  employee_code: {
    type: DataTypes.STRING(50),
    allowNull: false,
    comment: "Unique auto-generated employee code e.g. EMP-0001",
  },
  department: {
    type: DataTypes.STRING(100),
    allowNull: true,
  },
  designation: {
    type: DataTypes.STRING(100),
    allowNull: true,
  },
  qualification: {
    type: DataTypes.STRING(100),
    allowNull: true,
  },
  specialization: {
    type: DataTypes.STRING(100),
    allowNull: true,
  },
  registration_number: {
    type: DataTypes.STRING(100),
    allowNull: true,
  },
  experience_years: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  join_date: {
    type: DataTypes.DATEONLY,
    allowNull: true,
  },
  shift: {
    type: DataTypes.STRING(100),
    allowNull: true,
  },
  salary: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: true,
  },
  salary_type: {
    type: DataTypes.STRING(50),
    allowNull: true,
  },
  dob: {
    type: DataTypes.DATEONLY,
    allowNull: true,
  },
  gender: {
    type: DataTypes.STRING(20),
    allowNull: true,
  },
  blood_group: {
    type: DataTypes.STRING(10),
    allowNull: true,
  },
  phone: {
    type: DataTypes.STRING(50),
    allowNull: true,
  },
  alt_phone: {
    type: DataTypes.STRING(50),
    allowNull: true,
  },
  aadhaar: {
    type: DataTypes.STRING(50),
    allowNull: true,
  },
  address: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  city: {
    type: DataTypes.STRING(100),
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
  emergency_contact_name: {
    type: DataTypes.STRING(100),
    allowNull: true,
  },
  emergency_contact_phone: {
    type: DataTypes.STRING(50),
    allowNull: true,
  },
  emergency_contact_relation: {
    type: DataTypes.STRING(50),
    allowNull: true,
  },
  photo_url: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
};

module.exports = staffProfileSchemaBlueprint;
