require('dotenv').config();
const dbManager = require("./utils/dbManager");
const fs = require('fs');

async function testSync() {
  try {
    console.log("Testing getTenantConnection on clinic_shifa...");
    // We assume clinic_shifa or similar. Let's just query TenantConnection to get the first one.
    const TenantConnection = require("./models/tenantConnection.model");
    const masterSequelize = require("./config/db.config");
    await masterSequelize.authenticate();
    const conn = await TenantConnection.findOne({ where: { deleted_at: null } });
    if (!conn) {
      console.log("No tenant connection found");
      return;
    }
    console.log("Found tenant:", conn.database_name);
    await dbManager.getTenantConnection(conn.database_name);
    console.log("Success!");
  } catch (err) {
    console.error("ERROR:");
    console.error(err);
    fs.writeFileSync('error_log.txt', err.stack || err.message || String(err));
  }
  process.exit(0);
}

testSync();
