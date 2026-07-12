const express = require("express");
const router = express.Router();
const masterController = require("../controllers/master.controller");
const { requirePermission } = require("../middlewares/auth.middleware");

// Generic Master Routes
// :entity can be consultation-services, lab-tests, medicines, procedures

// GET does not require full permission, just view (doctors/receptionists can read)
router.get("/:entity", requirePermission("master", "view"), masterController.getAll);

// Create, Update, Delete require create/update/delete permissions (typically Admin)
router.post("/:entity", requirePermission("master", "create"), masterController.create);
router.put("/:entity/reorder", requirePermission("master", "update"), masterController.reorder);
router.put("/:entity/:id", requirePermission("master", "update"), masterController.update);
router.patch("/:entity/:id/status", requirePermission("master", "update"), masterController.updateStatus);

module.exports = router;
