const { DataTypes } = require("sequelize");

/**
 * Daily Counter schema for generating atomic, race-condition-free queue tokens.
 * Table resets counters daily per doctor or clinic.
 */
const dailyCounterSchemaBlueprint = {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  date: {
    type: DataTypes.DATEONLY,
    allowNull: false,
    comment: "The date for this counter"
  },
  doctor_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
    comment: "If null, it's a clinic-wide counter. If set, tokens are per-doctor."
  },
  last_token_number: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
    comment: "The last assigned token number"
  }
};

module.exports = dailyCounterSchemaBlueprint;
