const express = require("express");
const superAdminController = require("../controllers/superAdmin.controller");

const router = express.Router();

// Route to register a clinic and dynamically build its database
router.post("/register-clinic", superAdminController.registerClinic);
router.get("/clinics/verify/:code", superAdminController.verifyClinicByCode);
router.get("/clinics", superAdminController.getClinics);
router.put("/clinics/:id", superAdminController.updateClinic);
router.patch("/clinics/:id/toggle-status", superAdminController.toggleClinicStatus);

module.exports = router;

