const { Sequelize } = require("sequelize");
const masterSequelize = require("../config/db.config");

// Blueprints
const userBlueprint = require("../models/user.model");
const patientBlueprint = require("../models/patient.model");
const medicineBlueprint = require("../models/medicine.model");
const prescriptionBlueprint = require("../models/prescription.model");

// Connection Map to cache tenant connections
const connectionMap = new Map();

/**
 * Connect to a specific tenant's database dynamically (Async)
 * @param {string} dbName - The name of the tenant's physical database
 * @returns {Promise<object>} The Sequelize connection and its defined models
 */
const getTenantConnection = async (dbName) => {
  if (connectionMap.has(dbName)) {
    return connectionMap.get(dbName);
  }

  // Defer require to avoid circular dependency
  const TenantConnection = require("../models/tenantConnection.model");

  // Query master registry with password scope
  const config = await TenantConnection.scope("withPassword").findOne({
    where: { database_name: dbName, deleted_at: null }
  });

  if (!config) {
    throw new Error(`No tenant connection configuration found for database: ${dbName}`);
  }

  // Decrypt DB password
  const dbPassword = config.getDecryptedPassword();

  console.log(`[dbManager] Creating connection pool for database: ${dbName} at ${config.database_host}`);

  // Establish connection to tenant database
  const sequelize = new Sequelize(
    dbName,
    config.database_username,
    dbPassword,
    {
      host: config.database_host,
      port: config.database_port,
      dialect: "postgres",
      logging: false,
      pool: {
        max: 5,
        min: 0,
        acquire: 30000,
        idle: 10000,
      },
      dialectOptions: config.ssl_enabled ? {
        ssl: {
          require: true,
          rejectUnauthorized: false
        }
      } : {}
    }
  );

  // Define models on this connection using blueprints
  const User = sequelize.define("User", userBlueprint, { 
    tableName: "users", 
    timestamps: true, 
    paranoid: true,
    underscored: true 
  });
  
  const Patient = sequelize.define("Patient", patientBlueprint, { 
    tableName: "patients", 
    timestamps: true, 
    paranoid: true,
    underscored: true 
  });
  
  const Medicine = sequelize.define("Medicine", medicineBlueprint, { 
    tableName: "medicines", 
    timestamps: true, 
    paranoid: true,
    underscored: true 
  });
  
  const Prescription = sequelize.define("Prescription", prescriptionBlueprint, { 
    tableName: "prescriptions", 
    timestamps: true, 
    paranoid: true,
    underscored: true 
  });

  // Define relationships
  Patient.hasMany(Prescription, { foreignKey: "patient_id", as: "prescriptions", onDelete: "CASCADE" });
  Prescription.belongsTo(Patient, { foreignKey: "patient_id", as: "patient" });

  Medicine.hasMany(Prescription, { foreignKey: "medicine_id", as: "prescriptions" });
  Prescription.belongsTo(Medicine, { foreignKey: "medicine_id", as: "medicine" });

  const tenantConnection = {
    sequelize,
    models: {
      User,
      Patient,
      Medicine,
      Prescription,
    },
  };

  connectionMap.set(dbName, tenantConnection);
  return tenantConnection;
};

/**
 * Programmatically create a physical PostgreSQL database for a new tenant clinic
 * @param {string} dbName - The target database name
 */
const createTenantDatabase = async (dbName) => {
  try {
    console.log(`[dbManager] Checking if database "${dbName}" already exists...`);

    // Check if the database already exists in PostgreSQL
    const [results] = await masterSequelize.query(
      `SELECT 1 FROM pg_database WHERE datname = '${dbName}'`
    );

    if (results.length > 0) {
      console.log(`[dbManager] Database "${dbName}" already exists. Connecting to it...`);
    } else {
      console.log(`[dbManager] Creating physical database: "${dbName}"...`);
      await masterSequelize.query(`CREATE DATABASE "${dbName}"`);
      console.log(`[dbManager] Database "${dbName}" created successfully.`);

      // Wait for PostgreSQL catalog updates
      await new Promise((resolve) => setTimeout(resolve, 500));
    }

    // Resolve tenant connection
    const tenantConnection = await getTenantConnection(dbName);
    
    // Inject User Status ENUM before syncing tables
    console.log(`[dbManager] Initializing ENUMs for: "${dbName}"...`);
    await tenantConnection.sequelize.query(`
      DO $$
      BEGIN
          IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'user_status') THEN
              CREATE TYPE user_status AS ENUM ('ACTIVE', 'BLOCKED', 'DISABLED', 'DELETED');
          END IF;
      END$$;
    `);

    // Sync schema tables (alter: true to not drop existing data)
    console.log(`[dbManager] Syncing tables for: "${dbName}"...`);
    await tenantConnection.sequelize.sync({ alter: true });
    console.log(`[dbManager] Tables synced successfully for: "${dbName}".`);

    return tenantConnection;
  } catch (error) {
    console.error(`Error creating tenant database "${dbName}":`, error);
    throw error;
  }
};

module.exports = {
  getTenantConnection,
  createTenantDatabase,
  connectionMap,
};
