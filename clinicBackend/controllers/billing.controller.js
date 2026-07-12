const response = require("../utils/response");
const AppError = require("../utils/AppError");
const BillingService = require("../services/billing.service");

// Helper to get BillingService instance
const getBillingService = (req) => {
  return new BillingService(req.models);
};

exports.getInvoices = async (req, res) => {
  const { Invoice, Patient, Visit } = req.models;
  const invoices = await Invoice.findAll({
    include: [
      { model: Patient, as: 'patient', attributes: ['id', 'name', 'phone'] },
      { model: Visit, as: 'visit', attributes: ['id', 'visit_date', 'status'] }
    ],
    order: [['created_at', 'DESC']]
  });
  return response.success(res, "Invoices fetched successfully", invoices);
};

exports.getInvoiceById = async (req, res) => {
  const { id } = req.params;
  const billingService = getBillingService(req);
  
  const invoice = await billingService.getInvoiceDetails(id);
  if (!invoice) throw new AppError("Invoice not found", 404);

  return response.success(res, "Invoice details fetched", invoice);
};

exports.generateConsultationInvoice = async (req, res) => {
  const { visit_id, patient_id } = req.body;
  const { Visit } = req.models;
  
  const visit = await Visit.findByPk(visit_id);
  if (!visit) throw new AppError("Visit not found", 404);

  const billingService = getBillingService(req);
  
  const invoice = await billingService.createConsultationInvoice(visit_id, patient_id || visit.patient_id, req.user.id);

  return response.success(res, "Consultation Invoice generated successfully", invoice, 201);
};

exports.addPayment = async (req, res) => {
  const { invoice_id } = req.params;
  const { amount, payment_method, reference_no } = req.body; // payment_method -> payment_method_id in the DB

  const billingService = getBillingService(req);
  
  // Note: we should use the PaymentMethod ID. For V1 we assume the client sends the correct ID
  // Or if they send a string like "CASH", we need to look it up.
  let paymentMethodId = payment_method;
  
  // Quick fix to look up PaymentMethod by name if a string is sent instead of ID
  if (isNaN(paymentMethodId)) {
    const { PaymentMethod } = req.models;
    const pm = await PaymentMethod.findOne({ where: { name: payment_method } });
    if (!pm) throw new AppError(`Payment method ${payment_method} not found`, 404);
    paymentMethodId = pm.id;
  }

  const result = await billingService.recordPayment(
    invoice_id, 
    amount, 
    paymentMethodId, 
    reference_no, 
    req.user.id
  );

  return response.success(res, "Payment recorded successfully", result, 201);
};

exports.getPayments = async (req, res) => {
  const { Payment, Patient, Invoice } = req.models;
  const payments = await Payment.findAll({
    include: [
      { model: Invoice, as: 'invoice', attributes: ['id', 'invoice_number', 'patient_id'], include: [{ model: Patient, as: 'patient', attributes: ['id', 'name'] }] }
    ],
    order: [['payment_date', 'DESC']]
  });
  return response.success(res, "Payments fetched successfully", payments);
};

exports.cancelInvoice = async (req, res) => {
  const { invoice_id } = req.params;
  const billingService = getBillingService(req);

  const invoice = await billingService.cancelInvoice(invoice_id, req.user.id);
  return response.success(res, "Invoice cancelled successfully", invoice);
};

exports.refundPayment = async (req, res) => {
  const { payment_id } = req.params;
  const { refund_reason } = req.body;
  const billingService = getBillingService(req);

  const result = await billingService.refundPayment(payment_id, refund_reason, req.user.id);
  return response.success(res, "Payment refunded successfully", result);
};

exports.applyDiscount = async (req, res) => {
  const { invoice_id } = req.params;
  const { discount_amount, discount_reason } = req.body;
  const billingService = getBillingService(req);

  const invoice = await billingService.applyDiscount(invoice_id, discount_amount, discount_reason, req.user.id);
  return response.success(res, "Discount applied successfully", invoice);
};

// Kept for backward compatibility with UI if it still allows manual adding of items
exports.addInvoiceItem = async (req, res) => {
  const { invoice_id } = req.params;
  const { item_type, item_name, quantity, unit_price } = req.body;
  const { Invoice, InvoiceItem } = req.models;

  const invoice = await Invoice.findByPk(invoice_id);
  if (!invoice) throw new AppError("Invoice not found", 404);

  if (invoice.status === "PAID") {
    throw new AppError("Cannot add items to a paid invoice", 400);
  }

  const amount = parseInt(quantity) * parseFloat(unit_price);

  const item = await InvoiceItem.create({
    invoice_id,
    item_type,
    item_name,
    quantity,
    unit_price,
    total: amount, // updated from 'amount' to 'total'
    created_by: req.user.id
  });

  // Manually update totals (since not using Service for manual items right now)
  const newSubtotal = parseFloat(invoice.subtotal) + amount;
  const newGrandTotal = newSubtotal + parseFloat(invoice.tax_amount) - parseFloat(invoice.discount_amount);
  const newBalance = newGrandTotal - parseFloat(invoice.paid_amount);

  await invoice.update({
    subtotal: newSubtotal,
    grand_total: newGrandTotal,
    balance_amount: newBalance
  });

  return response.success(res, "Item added successfully", item, 201);
};

exports.removeInvoiceItem = async (req, res) => {
  const { invoice_id, item_id } = req.params;
  const { Invoice, InvoiceItem } = req.models;

  const invoice = await Invoice.findByPk(invoice_id);
  if (!invoice) throw new AppError("Invoice not found", 404);

  if (invoice.status === "PAID") {
    throw new AppError("Cannot remove items from a paid invoice", 400);
  }

  const item = await InvoiceItem.findOne({ where: { id: item_id, invoice_id } });
  if (!item) throw new AppError("Item not found", 404);

  const amount = parseFloat(item.total);
  await item.destroy();

  const newSubtotal = parseFloat(invoice.subtotal) - amount;
  const newGrandTotal = newSubtotal + parseFloat(invoice.tax_amount) - parseFloat(invoice.discount_amount);
  const newBalance = newGrandTotal - parseFloat(invoice.paid_amount);

  await invoice.update({
    subtotal: newSubtotal,
    grand_total: newGrandTotal,
    balance_amount: newBalance
  });

  return response.success(res, "Item removed successfully");
};
