const express = require("express");
const visitController = require("../controllers/visit.controller");
const { requirePermission } = require("../middlewares/auth.middleware");

const router = express.Router();

// Get all consultations (History)
router.route("/")
  .get(requirePermission("medical", "view"), visitController.getAllConsultations);

// Diagnoses Analytics
router.route("/analytics/diagnoses")
  .get(requirePermission("medical", "view"), visitController.getDiagnosesAnalytics);

// Workspace Data
router.route("/workspace/:visitId")
  .get(requirePermission("appointments", "view"), visitController.getWorkspaceData);

// Save Draft
router.route("/:visitId")
  .put(requirePermission("appointments", "update"), visitController.saveDraft);

// Complete Visit
router.route("/:visitId/complete")
  .post(requirePermission("appointments", "update"), visitController.completeVisit);

module.exports = router;
