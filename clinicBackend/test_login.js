require('dotenv').config();
const { Sequelize } = require('sequelize');

async function run() {
  const tenantDb = new Sequelize('clinic_za11', process.env.DB_USER, process.env.DB_PASSWORD, {
    host: process.env.DB_HOST,
    dialect: 'postgres',
    logging: false,
  });
  
  const [users] = await tenantDb.query("SELECT id, name, email, role, role_id, status FROM users");
  console.log("Users in clinic_za11:", users);
  
  process.exit();
}
run();
