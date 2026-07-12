const { Sequelize } = require("sequelize");
require('dotenv').config();
const masterSequelize = require("./config/db.config");
const dbManager = require("./utils/dbManager");
const TenantConnection = require("./models/tenantConnection.model");

async function syncAll() {
  await masterSequelize.authenticate();
  const connections = await TenantConnection.scope("withPassword").findAll({ where: { deleted_at: null } });
  
  for (const conn of connections) {
    console.log(`Syncing ${conn.database_name}...`);
    const tenant = await dbManager.getTenantConnection(conn.database_name);
    await tenant.sequelize.sync({ alter: true });
    console.log(`Synced ${conn.database_name}`);
  }
  process.exit(0);
}

syncAll().catch(console.error);
