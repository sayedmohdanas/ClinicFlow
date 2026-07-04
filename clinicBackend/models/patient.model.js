const { DataTypes } = require("sequelize");
const { uuidv7 } = require("../utils/uuidv7");

const patientSchemaBlueprint = {
  id: {
    type: DataTypes.UUID,
    defaultValue: () => uuidv7(),
    primaryKey: true,
  },
  name: {
    type: DataTypes.STRING(255),
    allowNull: false,
  },
  age: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  phone: {
    type: DataTypes.STRING(50),
    allowNull: true,
  },
  bp: {
    type: DataTypes.STRING(50),
    allowNull: true,
  },
  weight: {
    type: DataTypes.FLOAT,
    allowNull: true,
  },
  status: {
    type: DataTypes.ENUM("Waiting", "In Consultation", "Under Treatment", "Completed"),
    defaultValue: "Waiting",
    allowNull: false,
  },
  created_by: {
    type: DataTypes.UUID,
    allowNull: true,
  },
  updated_by: {
    type: DataTypes.UUID,
    allowNull: true,
  }
};

module.exports = patientSchemaBlueprint;
