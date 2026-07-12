const express = require("express");
const reportsController = require("../controllers/reports.controller");
const { requirePermission } = require("../middlewares/auth.middleware");

const router = express.Router();

// GET /clinic/reports/dashboard
router.route("/dashboard")
  .get(requirePermission("reports", "view"), reportsController.getDashboardData);

module.exports = router;
