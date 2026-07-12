const { Sequelize } = require("sequelize");
require('dotenv').config();
const masterSequelize = require("./config/db.config");

async function fix() {
  await masterSequelize.authenticate();
  console.log("Fixing clinics columns...");
  await masterSequelize.query(`ALTER TABLE clinics DROP COLUMN created_by, DROP COLUMN updated_by;`);
  console.log("Dropped created_by and updated_by");
  process.exit(0);
}
fix().catch(console.error);
