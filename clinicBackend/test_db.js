require('dotenv').config();
const { Sequelize } = require('sequelize');

const masterDb = new Sequelize(process.env.DB_MASTER_NAME, process.env.DB_USER, process.env.DB_PASSWORD, {
  host: process.env.DB_HOST,
  dialect: 'postgres',
  logging: false,
});

async function run() {
  const [results] = await masterDb.query("SELECT * FROM tenant_connections");
  console.log("Tenants:", results);
  
  if (results.length > 0) {
    const tenantDbName = 'clinic_za11';
    const tenantDb = new Sequelize(tenantDbName, process.env.DB_USER, process.env.DB_PASSWORD, {
      host: process.env.DB_HOST,
      dialect: 'postgres',
      logging: false,
    });
    
    const [queue] = await tenantDb.query("SELECT * FROM opd_queue ORDER BY id DESC LIMIT 5");
    console.log("OPD Queues:", queue);
    
    const [visits] = await tenantDb.query("SELECT * FROM visits ORDER BY id DESC LIMIT 5");
    console.log("Visits:", visits);
    
    const [appointments] = await tenantDb.query("SELECT * FROM appointments ORDER BY id DESC LIMIT 5");
    console.log("Appointments:", appointments);
  }
  process.exit();
}
run();
