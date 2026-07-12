require('dotenv').config();
const { Sequelize } = require('sequelize');
const { getTenantConnection } = require('./utils/dbManager');

async function run() {
  const tenantDbName = 'clinic_za11';
  const tenantConnection = await getTenantConnection(tenantDbName);
  
  const { OPDQueue, Visit, Appointment } = tenantConnection.models;
  
  const queueEntry = await OPDQueue.findByPk(5, { include: [{ model: Visit, as: 'visit' }] });
  console.log("queueEntry:", queueEntry ? queueEntry.toJSON() : null);
  
  if (queueEntry && queueEntry.visit) {
    console.log("appointment_id:", queueEntry.visit.appointment_id);
    
    if (queueEntry.visit.appointment_id) {
      const appointment = await Appointment.findByPk(queueEntry.visit.appointment_id);
      console.log("Appointment:", appointment ? appointment.toJSON() : null);
      if (appointment) {
        console.log("Would update appointment to COMPLETED");
        await appointment.update({ status: 'COMPLETED' });
      }
    } else {
      console.log("No appointment_id found on visit!");
    }
  }
  process.exit();
}
run();
