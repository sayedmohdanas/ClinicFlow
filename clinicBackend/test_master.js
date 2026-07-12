require('dotenv').config();
const { Sequelize } = require('sequelize');
const masterDb = new Sequelize(process.env.DB_MASTER_NAME, process.env.DB_USER, process.env.DB_PASSWORD, {
  host: process.env.DB_HOST,
  dialect: 'postgres',
  logging: false,
});
async function run() {
  const [clinics] = await masterDb.query("SELECT id, name, clinic_code, status FROM clinics");
  console.log("Clinics:", clinics);
  process.exit();
}
run();
