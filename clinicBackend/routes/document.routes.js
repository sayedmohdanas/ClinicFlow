const express = require("express");
const documentController = require("../controllers/document.controller");
const { requirePermission } = require("../middlewares/auth.middleware");
const { upload } = require("../utils/uploadStorage");

const router = express.Router();

router.route("/")
  .get(requirePermission("medical", "view"), documentController.getDocuments)
  .post(
    requirePermission("medical", "create"),
    upload.single("file"),
    documentController.uploadDocument
  );

router.route("/:id")
  .delete(requirePermission("medical", "delete"), documentController.deleteDocument);

module.exports = router;
