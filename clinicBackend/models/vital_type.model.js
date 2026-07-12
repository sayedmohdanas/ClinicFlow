const { DataTypes } = require("sequelize");

const vitalTypeSchemaBlueprint = {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  name: {
    type: DataTypes.STRING(100),
    allowNull: false,
    comment: "e.g., Blood Pressure, Pulse, Blood Sugar Random",
  },
  unit: {
    type: DataTypes.STRING(50),
    allowNull: true,
    comment: "e.g., mmHg, bpm, mg/dL",
  },
  category: {
    type: DataTypes.STRING(50),
    allowNull: true,
    defaultValue: "General",
  },
  is_reception_vital: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    comment: "If true, this vital can be collected during check-in by receptionist"
  }
};

module.exports = vitalTypeSchemaBlueprint;
