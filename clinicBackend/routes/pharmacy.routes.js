const express = require("express");
const pharmacyController = require("../controllers/pharmacy.controller");
const { requirePermission } = require("../middlewares/auth.middleware");

const router = express.Router();

// Get all pending prescriptions
router.route("/pending-prescriptions")
  .get(requirePermission("inventory", "view"), pharmacyController.getPendingPrescriptions);

// Get specific prescription
router.route("/prescriptions/:id")
  .get(requirePermission("inventory", "view"), pharmacyController.getPrescriptionById);

// Dispense and generate invoice
router.route("/dispense")
  .post(requirePermission("inventory", "update"), pharmacyController.dispenseMedicines);

module.exports = router;
