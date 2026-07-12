const { DataTypes } = require("sequelize");

const invoiceItemSchemaBlueprint = {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  invoice_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  item_type: {
    type: DataTypes.ENUM("CONSULTATION", "MEDICINE", "LAB", "PROCEDURE"),
    allowNull: false,
  },
  item_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
    comment: "Nullable for consultation, links back to the specific prescription, lab order, or master record",
  },
  item_name: {
    type: DataTypes.STRING(255),
    allowNull: false,
  },
  unit_name: {
    type: DataTypes.STRING(50),
    allowNull: true,
  },
  batch_number: {
    type: DataTypes.STRING(100),
    allowNull: true,
    comment: "Medicine only",
  },
  quantity: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 1,
  },
  unit_price: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
  },
  discount: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    defaultValue: 0.00,
  },
  total: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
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

module.exports = invoiceItemSchemaBlueprint;
