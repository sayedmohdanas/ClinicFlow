const express = require("express");
const settingsController = require("../controllers/settings.controller");
const { requirePermission } = require("../middlewares/auth.middleware");

const router = express.Router();

// Get Clinic Settings (Only users with settings.view permission)
router.get("/", requirePermission("settings", "view"), settingsController.getClinicSettings);

// Update Clinic Settings (Only users with settings.update permission)
router.put("/", requirePermission("settings", "update"), settingsController.updateClinicSettings);

module.exports = router;
