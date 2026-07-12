const { Sequelize } = require('sequelize');
const { MODULE_PERMISSIONS } = require('./constants/permissions');

const masterSequelize = new Sequelize(
  process.env.DB_NAME || 'clinicflow_master',
  process.env.DB_USER || 'postgres',
  process.env.DB_PASSWORD || 'postgres',
  {
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432', 10),
    dialect: 'postgres',
    logging: false
  }
);

async function patch() {
  const [connections] = await masterSequelize.query(`SELECT database_name, database_username, database_password FROM tenant_connections WHERE deleted_at IS NULL;`);
  
  const allPermissions = Object.entries(MODULE_PERMISSIONS).reduce((acc, [mod, actions]) => {
    acc[mod] = actions;
    return acc;
  }, {});

  for (const conn of connections) {
    console.log(`Patching ${conn.database_name}...`);
    // NOTE: This assumes default password of postgres for dev if decrypted is too hard to get manually
    const tenantDb = new Sequelize(
      conn.database_name,
      conn.database_username,
      process.env.DB_PASSWORD || 'postgres',
      {
        host: process.env.DB_HOST || 'localhost',
        port: parseInt(process.env.DB_PORT || '5432', 10),
        dialect: 'postgres',
        logging: false
      }
    );

    try {
      await tenantDb.query(`UPDATE roles SET permissions = '${JSON.stringify(allPermissions)}' WHERE name = 'Clinic Admin'`);
      console.log(`Successfully patched Clinic Admin in ${conn.database_name}`);
    } catch(e) {
      console.error(`Failed on ${conn.database_name}:`, e.message);
    }
  }
  process.exit(0);
}
patch();
