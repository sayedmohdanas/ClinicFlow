const { DataTypes } = require("sequelize");

const medicineSchemaBlueprint = {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  name: {
    type: DataTypes.STRING(255),
    allowNull: false,
    unique: 'unique_medicine'
  },
  generic_name: {
    type: DataTypes.STRING(255),
    allowNull: true,
  },
  strength: {
    type: DataTypes.STRING(100),
    allowNull: true,
    unique: 'unique_medicine'
  },
  unit: {
    type: DataTypes.STRING(50),
    allowNull: true,
  },
  category: {
    type: DataTypes.STRING(100),
    allowNull: true,
  },
  manufacturer_name: {
    type: DataTypes.STRING(255),
    allowNull: true,
    unique: 'unique_medicine'
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  default_price: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    defaultValue: 0.00,
  },
  stock: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
  },
  display_order: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
  },
  active: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: true,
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

module.exports = medicineSchemaBlueprint;
