const masterSequelize = require('./config/db.config');
const Clinic = require('./models/clinic.model');

(async () => {
  try {
    const clinics = await Clinic.findAll();
    console.log("Clinics in DB:", clinics.map(c => ({ code: c.clinic_code, name: c.name, modules: c.allowed_modules })));
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
})();
