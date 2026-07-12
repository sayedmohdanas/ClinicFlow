const { Sequelize } = require("sequelize");
require('dotenv').config();
const masterSequelize = require("./config/db.config");
require("./models/clinic.model"); // Ensure it's imported
require("./models/tenantConnection.model");

async function syncMaster() {
  await masterSequelize.authenticate();
  console.log("Syncing master database...");
  await masterSequelize.sync({ alter: true });
  console.log("Master database synced successfully.");
  process.exit(0);
}

syncMaster().catch(console.error);
