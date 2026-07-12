const { Client } = require("pg");
const app = require("./app");
const masterSequelize = require("./config/db.config");
// trigger restart - complete integer key setup

const PORT = process.env.PORT || 5000;

/**
 * Self-healing bootstrap function to ensure 'clinicflow_main' exists in PostgreSQL
 */
const bootstrapMasterDatabase = async () => {
  const dbName = process.env.DB_MASTER_NAME || "clinicflow_main";
  
  // Connect to the default 'postgres' database which always exists
  const client = new Client({
    host: process.env.DB_HOST || "localhost",
    port: process.env.DB_PORT || 5432,
    user: process.env.DB_USER || "postgres",
    password: process.env.DB_PASSWORD || "admin123",
    database: "postgres", // default system database
  });

  try {
    await client.connect();
    
    // Check if database exists
    const res = await client.query(`SELECT 1 FROM pg_database WHERE datname = $1`, [dbName]);
    
    if (res.rowCount === 0) {
      console.log(`[Bootstrap] Master database "${dbName}" not found. Creating it...`);
      // Create master database
      await client.query(`CREATE DATABASE "${dbName}"`);
      console.log(`[Bootstrap] Master database "${dbName}" created successfully.`);
    } else {
      console.log(`[Bootstrap] Master database "${dbName}" already exists.`);
    }
  } catch (error) {
    console.error("[Bootstrap] Database checking failed:", error);
  } finally {
    await client.end();
  }
};

/**
 * Bootstrap Master Database ENUM Types
 */
const bootstrapMasterEnums = async () => {
  try {
    console.log("[Bootstrap] Ensuring master PostgreSQL ENUM types exist...");
    await masterSequelize.query(`
      DO $$
      BEGIN
          IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'clinic_status') THEN
              CREATE TYPE clinic_status AS ENUM ('ACTIVE', 'SUSPENDED', 'INACTIVE', 'DELETED');
          END IF;
          IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'connection_status') THEN
              CREATE TYPE connection_status AS ENUM ('ACTIVE', 'FAILED', 'DISCONNECTED');
          END IF;
          IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'subscription_status') THEN
              CREATE TYPE subscription_status AS ENUM ('TRIAL', 'ACTIVE', 'EXPIRED', 'CANCELLED');
          END IF;
      END$$;
    `);
    console.log("[Bootstrap] Master ENUM types verified/created successfully.");
  } catch (error) {
    console.error("[Bootstrap] ENUM creation failed:", error);
    throw error;
  }
};

// Start bootstrapping and run the server
(async () => {
  // 1. Ensure clinicflow_main database exists
  await bootstrapMasterDatabase();

  try {
    // 2. Initialize Master Database ENUMs
    await bootstrapMasterEnums();

    // 3. Synchronize Master Database Tables (e.g. 'clinics' table)
    console.log("[Server] Syncing Master database registry schema...");
    await masterSequelize.sync({ alter: true });
    console.log("[Server] Master database synced successfully.");

    // 3. Start Listening for HTTP Requests
    const server = app.listen(PORT, '0.0.0.0', () => {
      console.log(`===================================================`);
      console.log(` ClinicFlow Backend Server running on port ${PORT}`);
      console.log(` Environment: ${process.env.NODE_ENV || "development"}`);
      console.log(`===================================================`);
    });

    // Handle abrupt shutdown errors gracefully
    process.on("unhandledRejection", (err) => {
      console.log("UNHANDLED REJECTION! Shutting down gracefully...");
      console.error(err);
      server.close(() => {
        process.exit(1);
      });
    });

    process.on("uncaughtException", (err) => {
      console.log("UNCAUGHT EXCEPTION! Shutting down gracefully...");
      console.error(err);
      server.close(() => {
        process.exit(1);
      });
    });

  } catch (error) {
    console.error("Failed to start server due to connection error:", error);
    process.exit(1);
  }
})();
