const { Sequelize } = require("sequelize");
require("dotenv").config();

// Create master connection to the clinicflow_main database
const masterSequelize = new Sequelize(
  process.env.DB_MASTER_NAME || "clinicflow_main",
  process.env.DB_USER || "postgres",
  process.env.DB_PASSWORD || "admin123",
  {
    host: process.env.DB_HOST || "localhost",
    port: process.env.DB_PORT || 5432,
    dialect: "postgres",
    logging: false, // Set to console.log to debug SQL in dev
    pool: {
      max: 10,
      min: 2,
      acquire: 30000,
      idle: 15000
    }
  }
);

masterSequelize
  .authenticate()
  .then(() => {
    console.log("Successfully connected to Clinic Master database (clinicflow_main).");
  })
  .catch((err) => {
    console.error("Unable to connect to Master database (clinicflow_main):", err);
  });

module.exports = masterSequelize;
