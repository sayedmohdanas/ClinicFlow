const express = require("express");
const billingController = require("../controllers/billing.controller");
const { requirePermission } = require("../middlewares/auth.middleware");
const router = express.Router();

// Fetch all invoices
router.route("/invoices")
  .get(requirePermission("billing", "view"), billingController.getInvoices);

// Generate new consultation invoice
router.route("/invoices/generate")
  .post(requirePermission("billing", "create"), billingController.generateConsultationInvoice);

// Get specific invoice
router.route("/invoices/:id")
  .get(requirePermission("billing", "view"), billingController.getInvoiceById);

// Add item to invoice
router.route("/invoices/:invoice_id/items")
  .post(requirePermission("billing", "update"), billingController.addInvoiceItem);

// Remove item from invoice
router.route("/invoices/:invoice_id/items/:item_id")
  .delete(requirePermission("billing", "update"), billingController.removeInvoiceItem);

// Add payment to invoice
router.route("/invoices/:invoice_id/payments")
  .post(requirePermission("billing", "update"), billingController.addPayment);

// Cancel invoice
router.route("/invoices/:invoice_id/cancel")
  .post(requirePermission("billing", "update"), billingController.cancelInvoice);

// Apply discount
router.route("/invoices/:invoice_id/discount")
  .post(requirePermission("billing", "update"), billingController.applyDiscount);

// Refund payment
router.route("/payments/:payment_id/refund")
  .post(requirePermission("billing", "update"), billingController.refundPayment);

// Fetch all payments (ledger)
router.route("/payments")
  .get(requirePermission("billing", "view"), billingController.getPayments);

module.exports = router;
