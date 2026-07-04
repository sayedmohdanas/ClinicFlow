const express = require("express");
const patientController = require("../controllers/patient.controller");
const medicineController = require("../controllers/medicine.controller");
const prescriptionController = require("../controllers/prescription.controller");

// Middlewares
const tenantResolver = require("../middlewares/tenant.middleware");
const { protect, restrictTo } = require("../middlewares/auth.middleware");

const router = express.Router();

// 1. First resolve the tenant database connection (mandatory for all these endpoints)
router.use(tenantResolver);

// 2. Protect all endpoints below with JWT authentication
router.use(protect);

/* ==========================================================================
   Patient Queue Routes
   ========================================================================== */
router.route("/patients")
  .get(restrictTo("DOCTOR", "RECEPTIONIST"), patientController.getPatients)
  .post(restrictTo("DOCTOR", "RECEPTIONIST"), patientController.createPatient);

router.route("/patients/:id")
  .put(restrictTo("DOCTOR", "RECEPTIONIST"), patientController.updatePatient);

/* ==========================================================================
   Medicine Inventory Routes
   ========================================================================== */
router.route("/medicines")
  .get(restrictTo("DOCTOR", "PHARMACIST"), medicineController.getMedicines)
  .post(restrictTo("PHARMACIST"), medicineController.createMedicine);

router.route("/medicines/:id")
  .put(restrictTo("PHARMACIST"), medicineController.updateMedicine);

/* ==========================================================================
   Prescription Routes
   ========================================================================== */
router.route("/prescriptions")
  .get(restrictTo("DOCTOR", "PHARMACIST"), prescriptionController.getPrescriptions)
  .post(restrictTo("DOCTOR"), prescriptionController.createPrescription);

router.route("/prescriptions/:id/dispense")
  .put(restrictTo("PHARMACIST", "DOCTOR"), prescriptionController.dispensePrescription);

module.exports = router;
