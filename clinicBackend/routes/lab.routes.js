const express = require("express");
const labController = require("../controllers/lab.controller");
const { requirePermission } = require("../middlewares/auth.middleware");

const router = express.Router();

// Get pending lab orders
router.route("/pending-orders")
  .get(requirePermission("medical", "view"), labController.getPendingOrders);

// Get patient lab orders
router.route("/patient-orders")
  .get(requirePermission("medical", "view"), labController.getPatientLabOrders);

// Get specific lab order
router.route("/orders/:id")
  .get(requirePermission("medical", "view"), labController.getOrderById);



// Get all reports
router.route("/reports")
  .get(requirePermission("medical", "view"), labController.getAllReports);

// Collect sample
router.route("/orders/:id/collect-sample")
  .post(requirePermission("medical", "update"), labController.collectSample);

// Process test
router.route("/orders/:id/process")
  .post(requirePermission("medical", "update"), labController.processTest);

// Upload report
router.route("/orders/:id/upload-report")
  .post(requirePermission("medical", "update"), labController.uploadReport);

// Generate Invoice
router.route("/generate-invoice")
  .post(requirePermission("medical", "update"), labController.generateInvoice);

module.exports = router;
