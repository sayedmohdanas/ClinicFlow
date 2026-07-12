const express = require("express");
const patientController = require("../controllers/patient.controller");
const medicineController = require("../controllers/medicine.controller");
const prescriptionController = require("../controllers/prescription.controller");
const appointmentController = require("../controllers/appointment.controller");
const queueController = require("../controllers/queue.controller");
const staffController = require("../controllers/staff.controller");
const roleController = require("../controllers/role.controller");
const settingsRoutes = require("./settings.routes");
const masterRoutes = require("./master.routes");
// Middlewares
const tenantResolver = require("../middlewares/tenant.middleware");
const { protect, restrictTo, requirePermission } = require("../middlewares/auth.middleware");
const requireModule = require("../middlewares/module.middleware");

const router = express.Router();

// 1. First resolve the tenant database connection (mandatory for all these endpoints)
router.use(tenantResolver);

// 2. Protect all endpoints below with JWT authentication
router.use(protect);

/* ==========================================================================
   Staff / My Profile Routes
   ========================================================================== */
router.route("/me")
  .get(staffController.getMyProfile)
  .put(staffController.updateMyProfile);

/* ==========================================================================
   Settings Routes
   ========================================================================== */
router.use("/settings", requireModule("settings"), settingsRoutes);

/* ==========================================================================
   Master Data Routes
   ========================================================================== */
router.use("/master", masterRoutes);

/* ==========================================================================
   Patient Queue Routes
   ========================================================================== */
router.route("/patients")
  .all(requireModule("patients"))
  .get(requirePermission("patients", "view"), patientController.getPatients)
  .post(requirePermission("patients", "create"), patientController.createPatient);

router.route("/patients/:id")
  .all(requireModule("patients"))
  .get(requirePermission("patients", "view"), patientController.getPatientById)
  .put(requirePermission("patients", "update"), patientController.updatePatient);

/* ==========================================================================
   Medicine Inventory Routes
   ========================================================================== */
router.route("/medicines")
  .all(requireModule("pharmacy"))
  .get(requirePermission("inventory", "view"), medicineController.getMedicines)
  .post(requirePermission("inventory", "create"), medicineController.createMedicine);

router.route("/medicines/:id")
  .all(requireModule("pharmacy"))
  .put(requirePermission("inventory", "update"), medicineController.updateMedicine);

/* ==========================================================================
   Prescription Routes
   ========================================================================== */
router.route("/prescriptions")
  .all(requireModule("medical"))
  .get(requirePermission("medical", "view"), prescriptionController.getPrescriptions)
  .post(requirePermission("medical", "create"), prescriptionController.createPrescription);

router.route("/prescriptions/:id/dispense")
  .all(requireModule("medical"))
  .put(requirePermission("medical", "update"), prescriptionController.dispensePrescription);

/* ==========================================================================
   Appointment Routes
   ========================================================================== */
router.route("/appointments")
  .all(requireModule("appointments"))
  .get(requirePermission("appointments", "view"), appointmentController.getAppointments)
  .post(requirePermission("appointments", "create"), appointmentController.createAppointment);

router.route("/appointments/:id")
  .all(requireModule("appointments"))
  .put(requirePermission("appointments", "update"), appointmentController.updateAppointment);

/* ==========================================================================
   OPD Queue & Visit Routes
   ========================================================================== */
router.route("/queue")
  .all(requireModule("appointments")) // Or a specific queue module if you prefer
  .get(requirePermission("appointments", "view"), queueController.getQueue);

router.route("/queue/vitals/reception")
  .all(requireModule("appointments"))
  .get(requirePermission("appointments", "view"), queueController.getReceptionVitals);

router.route("/queue/walkin")
  .all(requireModule("appointments"))
  .post(requirePermission("appointments", "create"), queueController.walkIn);

router.route("/queue/checkin/:appointment_id")
  .all(requireModule("appointments"))
  .post(requirePermission("appointments", "update"), queueController.checkInAppointment);

router.route("/queue/:id/status")
  .all(requireModule("appointments"))
  .put(requirePermission("appointments", "update"), queueController.updateQueueStatus);

router.route("/appointments/:id/cancel")
  .all(requireModule("appointments"))
  .put(requirePermission("appointments", "update"), appointmentController.cancelAppointment);

const visitRoutes = require("./visit.routes");
const documentRoutes = require("./document.routes");
router.use("/visits", requireModule("appointments"), visitRoutes);
router.use("/documents", requireModule("medical"), documentRoutes);

/* ==========================================================================
   Roles & Permissions Routes
   ========================================================================== */
router.route("/modules")
  .get(roleController.getModules);

router.route("/roles")
  .get(requirePermission("roles", "view"), roleController.getRoles)
  .post(requirePermission("roles", "create"), roleController.createRole);

router.route("/roles/:id")
  .put(requirePermission("roles", "update"), roleController.updateRole)
  .delete(requirePermission("roles", "delete"), roleController.deleteRole);

/* ==========================================================================
   Staff Management Routes
   ========================================================================== */
router.route("/staff")
  .get(requirePermission("staff", "view"), staffController.getStaff)
  .post(requirePermission("staff", "create"), staffController.createStaff);

router.route("/staff/:id")
  .get(requirePermission("staff", "view"), staffController.getStaffById)
  .put(requirePermission("staff", "update"), staffController.updateStaff)
  .delete(requirePermission("staff", "delete"), staffController.deleteStaff);

router.route("/staff/:id/status")
  .patch(requirePermission("staff", "update"), staffController.updateStaffStatus);

router.route("/staff/:id/reset-password")
  .patch(requirePermission("staff", "update"), staffController.resetStaffPassword);

/* ==========================================================================
   Billing Routes
   ========================================================================== */
const billingRoutes = require("./billing.routes");
router.use("/billing", requireModule("billing"), billingRoutes);

/* ==========================================================================
   Reports Routes
   ========================================================================== */
const reportsRoutes = require("./reports.routes");
router.use("/reports", requireModule("reports"), reportsRoutes);

/* ==========================================================================
   Pharmacy & Lab Routes
   ========================================================================== */
const pharmacyRoutes = require("./pharmacy.routes");
router.use("/pharmacy", requireModule("pharmacy"), pharmacyRoutes);

const labRoutes = require("./lab.routes");
router.use("/lab", requireModule("medical"), labRoutes); // Assuming 'medical' or a 'lab' module exists. Using 'medical' per typical setup.

module.exports = router;
