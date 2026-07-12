require('dotenv').config();
const { Sequelize } = require('sequelize');

const masterDb = new Sequelize(process.env.DB_MASTER_NAME, process.env.DB_USER, process.env.DB_PASSWORD, {
  host: process.env.DB_HOST,
  dialect: 'postgres',
  logging: false,
});

async function run() {
  const [results] = await masterDb.query("SELECT * FROM tenant_connections");
  
  for (const tenant of results) {
    const tenantDbName = tenant.database_name;
    const tenantDb = new Sequelize(tenantDbName, process.env.DB_USER, process.env.DB_PASSWORD, {
      host: process.env.DB_HOST,
      dialect: 'postgres',
      logging: false,
    });
    
    try {
      console.log(`Fixing ${tenantDbName}...`);
      await tenantDb.query("ALTER TYPE enum_appointments_status ADD VALUE IF NOT EXISTS 'COMPLETED';");
      console.log(`Successfully added COMPLETED to ${tenantDbName}`);
      
      // Since it failed earlier, some appointments might be stuck in CHECKED_IN while visits are COMPLETED.
      // Let's fix them too.
      await tenantDb.query(`
        UPDATE appointments a
        SET status = 'COMPLETED'
        FROM visits v
        WHERE v.appointment_id = a.id AND v.status = 'COMPLETED' AND a.status = 'CHECKED_IN';
      `);
      console.log(`Fixed stuck appointments in ${tenantDbName}`);
    } catch (e) {
      console.error(`Error in ${tenantDbName}:`, e.message);
    }
  }
  process.exit();
}
run();
