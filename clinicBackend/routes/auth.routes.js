const express = require("express");
const authController = require("../controllers/auth.controller");
const tenantResolver = require("../middlewares/tenant.middleware");
const { protect } = require("../middlewares/auth.middleware");

const router = express.Router();

// Apply the tenantResolver middleware to resolve the clinic database before login
router.use(tenantResolver);

// Route to authenticate users (Doctor, Receptionist, Pharmacist)
router.post("/login", authController.login);
router.post("/forgot-password", authController.forgotPassword);

// Protected routes
router.use(protect);
router.put("/change-password", authController.changePassword);

module.exports = router;
