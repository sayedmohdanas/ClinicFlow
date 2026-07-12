const { DataTypes } = require("sequelize");

const visitProcedureSchemaBlueprint = {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  visit_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  procedure_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  status: {
    type: DataTypes.ENUM("PENDING", "COMPLETED", "CANCELLED"),
    defaultValue: "PENDING",
    allowNull: false,
  },
  remarks: {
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
  }
};

module.exports = visitProcedureSchemaBlueprint;
