const { Sequelize, Op } = require("sequelize");

class BillingService {
  constructor(models) {
    this.models = models;
  }

  async calculateConsultationFee(patientId) {
    // 1. Fetch clinic billing settings
    const settings = await this.models.ClinicBillingSettings.findOne();
    if (!settings) throw new Error("Billing settings not configured");

    const ConsultationService = this.models.ConsultationService;
    let feePolicy = "FIXED";
    let serviceName = "New Consultation";

    // 2. Check follow-up policy
    if (settings.follow_up_enabled) {
      // Find last COMPLETED visit
      const lastVisit = await this.models.Visit.findOne({
        where: {
          patient_id: patientId,
          status: "COMPLETED",
        },
        order: [["visit_date", "DESC"]],
      });

      if (lastVisit) {
        const daysSinceLastVisit = Math.floor((new Date() - new Date(lastVisit.visit_date)) / (1000 * 60 * 60 * 24));
        if (daysSinceLastVisit <= settings.follow_up_days) {
          feePolicy = "FOLLOW_UP_POLICY";
          switch (settings.follow_up_fee_type) {
            case "FREE":
              break;
            case "FIXED_AMOUNT":
              break;
            case "PERCENT_DISCOUNT":
              break;
            case "FULL_FEE":
              break;
          }
        }
      }
    }

    const service = await ConsultationService.findOne({ where: { name: serviceName, active: true } });
    let fee = service ? parseFloat(service.default_price) : 500;

    if (feePolicy === "FOLLOW_UP_POLICY") {
       if (settings.follow_up_fee_type === "FREE") fee = 0;
       else if (settings.follow_up_fee_type === "FIXED_AMOUNT") fee = settings.follow_up_fee_value;
       else if (settings.follow_up_fee_type === "PERCENT_DISCOUNT") fee = fee - (fee * (settings.follow_up_fee_value / 100));
    }

    return { fee, feePolicy, serviceName: service?.name || serviceName };
  }

  async generateInvoiceNumber(prefix) {
    const year = new Date().getFullYear();
    // In a real application, you might lock a daily/yearly counter table.
    // For simplicity, we just count the existing invoices and increment.
    const count = await this.models.Invoice.count({
      where: {
        invoice_number: { [Op.like]: `${prefix}-${year}-%` }
      }
    });
    const sequence = (count + 1).toString().padStart(6, '0');
    return `${prefix}-${year}-${sequence}`;
  }

  async generateReceiptNumber(prefix) {
    const year = new Date().getFullYear();
    const count = await this.models.Receipt.count({
      where: {
        receipt_number: { [Op.like]: `${prefix}-${year}-%` }
      }
    });
    const sequence = (count + 1).toString().padStart(6, '0');
    return `${prefix}-${year}-${sequence}`;
  }

  async createConsultationInvoice(visitId, patientId, userId) {
    const settings = await this.models.ClinicBillingSettings.findOne();
    const { fee, feePolicy } = await this.calculateConsultationFee(patientId);
    
    const invoiceNumber = await this.generateInvoiceNumber(settings.invoice_prefix);

    const transaction = await this.models.Invoice.sequelize.transaction();
    try {
      const taxAmount = fee * (settings.tax_percentage / 100);
      const grandTotal = fee + taxAmount;
      const initialStatus = grandTotal === 0 ? "PAID" : "PENDING";

      const invoice = await this.models.Invoice.create({
        invoice_number: invoiceNumber,
        patient_id: patientId,
        visit_id: visitId,
        invoice_type: "CONSULTATION",
        source_module: "CONSULTATION",
        status: initialStatus,
        invoice_date: new Date(),
        consultation_fee_policy: feePolicy,
        calculated_fee: fee,
        consultation_fee: fee,
        subtotal: fee,
        tax_amount: taxAmount,
        grand_total: grandTotal,
        balance_amount: grandTotal,
        created_by: userId,
      }, { transaction });

      await this.models.InvoiceItem.create({
        invoice_id: invoice.id,
        item_type: "CONSULTATION",
        item_name: feePolicy === "FOLLOW_UP_POLICY" ? "Follow-up Consultation" : "New Consultation",
        quantity: 1,
        unit_price: fee,
        total: fee,
        created_by: userId,
      }, { transaction });

      // Link status back to visit
      await this.models.Visit.update({
        payment_status: initialStatus
      }, { where: { id: visitId }, transaction });

      await transaction.commit();
      return invoice;
    } catch (err) {
      await transaction.rollback();
      throw err;
    }
  }

  async createPharmacyInvoice(patientId, visitId, prescriptionIds, userId) {
    const settings = await this.models.ClinicBillingSettings.findOne();
    if (!settings || !settings.enable_pharmacy) {
      throw new Error("Pharmacy module is disabled.");
    }
    
    // Allow either AUTOMATIC or PRESCRIPTION_ONLY, since the spec says 'Only active when enable_pharmacy = TRUE'
    const transaction = await this.models.Invoice.sequelize.transaction();
    try {
      const prescriptions = await this.models.Prescription.findAll({
        where: { id: { [Op.in]: prescriptionIds }, status: "Pending" },
        include: [{ model: this.models.Medicine, as: "medicine" }],
        transaction
      });

      if (prescriptions.length === 0) {
        throw new Error("No pending prescriptions found for the provided IDs.");
      }

      let subtotal = 0;
      const invoiceItemsData = [];
      const dispensedPrescriptionIds = [];

      for (const p of prescriptions) {
        if (!p.medicine) continue;
        const price = parseFloat(p.medicine.default_price || 0);
        const qty = parseInt(p.quantity || 1);
        const total = price * qty;
        
        subtotal += total;
        
        invoiceItemsData.push({
          item_type: "PHARMACY",
          item_id: p.id,
          item_name: p.medicine.name,
          quantity: qty,
          unit_price: price,
          total: total,
          created_by: userId
        });

        dispensedPrescriptionIds.push(p.id);
      }

      if (subtotal === 0) {
        throw new Error("Invoice total is 0, cannot generate empty invoice.");
      }

      const invoiceNumber = await this.generateInvoiceNumber(settings.invoice_prefix || "INV");
      const taxAmount = subtotal * (settings.tax_percentage / 100);
      const grandTotal = subtotal + taxAmount;

      const invoice = await this.models.Invoice.create({
        invoice_number: invoiceNumber,
        patient_id: patientId,
        visit_id: visitId,
        invoice_type: "PHARMACY",
        source_module: "PHARMACY",
        status: "PENDING",
        invoice_date: new Date(),
        subtotal: subtotal,
        tax_amount: taxAmount,
        grand_total: grandTotal,
        balance_amount: grandTotal,
        created_by: userId,
      }, { transaction });

      // Add items
      const itemsWithInvoiceId = invoiceItemsData.map(item => ({ ...item, invoice_id: invoice.id }));
      await this.models.InvoiceItem.bulkCreate(itemsWithInvoiceId, { transaction });

      // NOTE: Rule says "Update the prescription status only after medicines have actually been dispensed."
      // Since this method is triggered BY the dispense action, we update them here to DISPENSED.
      await this.models.Prescription.update(
        { status: "Dispensed" },
        { where: { id: { [Op.in]: dispensedPrescriptionIds } }, transaction }
      );

      await transaction.commit();
      return invoice;
    } catch (err) {
      await transaction.rollback();
      throw err;
    }
  }

  async createLabInvoice(patientId, visitId, labOrderIds, userId) {
    const settings = await this.models.ClinicBillingSettings.findOne() || {};
    const transaction = await this.models.Invoice.sequelize.transaction();
    try {
      const labOrders = await this.models.VisitLabOrder.findAll({
        where: { id: { [Op.in]: labOrderIds }, status: "SAMPLE_COLLECTED" },
        include: [{ model: this.models.LabTestMaster, as: "lab_test" }],
        transaction
      });

      if (labOrders.length === 0) {
        throw new Error("No eligible lab requests found. Ensure samples are collected before generating an invoice.");
      }

      let subtotal = 0;
      const invoiceItemsData = [];

      for (const order of labOrders) {
        if (!order.lab_test) continue;
        const price = parseFloat(order.lab_test.default_price || 0); // Assuming lab test has price, if not default 0
        const total = price * 1;
        
        subtotal += total;
        
        invoiceItemsData.push({
          item_type: "LAB",
          item_id: order.id,
          item_name: order.lab_test.name,
          quantity: 1,
          unit_price: price,
          total: total,
          created_by: userId
        });
      }

      const invoiceNumber = await this.generateInvoiceNumber(settings.invoice_prefix || "INV");
      const taxAmount = subtotal * ((settings.tax_percentage || 0) / 100);
      const grandTotal = subtotal + taxAmount;

      const invoice = await this.models.Invoice.create({
        invoice_number: invoiceNumber,
        patient_id: patientId,
        visit_id: visitId, // Can be null if external walk-in
        invoice_type: "LAB",
        source_module: "LAB",
        status: "PENDING",
        invoice_date: new Date(),
        subtotal: subtotal,
        tax_amount: taxAmount,
        grand_total: grandTotal,
        balance_amount: grandTotal,
        created_by: userId,
      }, { transaction });

      const itemsWithInvoiceId = invoiceItemsData.map(item => ({ ...item, invoice_id: invoice.id }));
      await this.models.InvoiceItem.bulkCreate(itemsWithInvoiceId, { transaction });

      await transaction.commit();
      return invoice;
    } catch (err) {
      await transaction.rollback();
      throw err;
    }
  }

  async recordPayment(invoiceId, amount, paymentMethodId, referenceNo, receivedBy) {
    const settings = await this.models.ClinicBillingSettings.findOne();
    const invoice = await this.models.Invoice.findByPk(invoiceId);
    
    if (!invoice) throw new Error("Invoice not found");
    if (invoice.status === "PAID") throw new Error("Invoice is already fully paid");

    const transaction = await this.models.Invoice.sequelize.transaction();
    try {
      // Create Payment
      const payment = await this.models.Payment.create({
        patient_id: invoice.patient_id,
        invoice_id: invoiceId,
        amount: amount,
        payment_method_id: paymentMethodId,
        payment_status: "SUCCESS",
        reference_number: referenceNo,
        received_by: receivedBy,
        created_by: receivedBy,
      }, { transaction });

      // Update Invoice Totals
      const newPaidAmount = parseFloat(invoice.paid_amount) + parseFloat(amount);
      const newBalance = parseFloat(invoice.grand_total) - newPaidAmount;
      const newStatus = newBalance <= 0 ? "PAID" : "PARTIALLY_PAID";

      await invoice.update({
        paid_amount: newPaidAmount,
        balance_amount: newBalance,
        status: newStatus,
        updated_by: receivedBy
      }, { transaction });

      // Generate Receipt
      const receiptNumber = await this.generateReceiptNumber(settings.receipt_prefix);
      const receipt = await this.models.Receipt.create({
        patient_id: invoice.patient_id,
        payment_id: payment.id,
        invoice_id: invoice.id,
        receipt_number: receiptNumber,
        receipt_type: invoice.invoice_type,
        generated_by: receivedBy,
      }, { transaction });

      // If it's a Consultation Invoice, sync Visit Status
      if (invoice.invoice_type === "CONSULTATION" && invoice.visit_id) {
        const visit = await this.models.Visit.findByPk(invoice.visit_id, { transaction });
        if (visit) {
          await visit.update({
            payment_status: newStatus
          }, { transaction });

          // Auto-Queue logic: If payment is made and they aren't in queue yet, add them.
          if (newStatus === "PAID" || newStatus === "PARTIALLY_PAID") {
            const existingQueue = await this.models.OPDQueue.findOne({ where: { visit_id: visit.id }, transaction });
            if (!existingQueue) {
              const today = new Date().toISOString().split('T')[0];
              const [counter] = await this.models.DailyCounter.findOrCreate({
                 where: { date: today, doctor_id: visit.doctor_id },
                 defaults: { last_token_number: 0 },
                 transaction
              });
              const updatedCounter = await counter.increment('last_token_number', { by: 1, transaction });
              const tokenNumber = updatedCounter.last_token_number;
              const token = `T-${String(tokenNumber).padStart(2, "0")}`;

              await this.models.OPDQueue.create({
                 visit_id: visit.id,
                 patient_id: visit.patient_id,
                 doctor_id: visit.doctor_id,
                 date: today,
                 token_number: token,
                 status: "WAITING",
                 priority: "NORMAL"
              }, { transaction });
            }
          }
        }
      }

      await transaction.commit();
      return { payment, receipt, invoice };
    } catch (err) {
      await transaction.rollback();
      throw err;
    }
  }

  async applyDiscount(invoiceId, discountAmount, reason, userId) {
    const invoice = await this.models.Invoice.findByPk(invoiceId);
    if (!invoice) throw new Error("Invoice not found");
    if (invoice.status !== "PENDING" && invoice.status !== "PARTIALLY_PAID") {
      throw new Error("Discounts can only be applied to open invoices.");
    }

    const newGrandTotal = parseFloat(invoice.subtotal) + parseFloat(invoice.tax_amount) - parseFloat(discountAmount);
    const newBalance = newGrandTotal - parseFloat(invoice.paid_amount);

    await invoice.update({
      discount_amount: discountAmount,
      discount_reason: reason,
      grand_total: newGrandTotal,
      balance_amount: newBalance,
      updated_by: userId
    });

    return invoice;
  }

  async cancelInvoice(invoiceId, userId) {
    const invoice = await this.models.Invoice.findByPk(invoiceId);
    if (!invoice) throw new Error("Invoice not found");
    if (parseFloat(invoice.paid_amount) > 0) throw new Error("Cannot cancel an invoice with payments. Refund payments first.");

    await invoice.update({
      status: "CANCELLED",
      updated_by: userId
    });
    
    // Sync Visit if Consultation
    if (invoice.invoice_type === "CONSULTATION" && invoice.visit_id) {
      await this.models.Visit.update({
        payment_status: "NOT_REQUIRED"
      }, { where: { id: invoice.visit_id } });
    }

    return invoice;
  }

  async refundPayment(paymentId, refundReason, userId) {
    const payment = await this.models.Payment.findByPk(paymentId);
    if (!payment) throw new Error("Payment not found");
    if (payment.payment_status === "REFUNDED") throw new Error("Payment is already refunded");

    const invoice = await this.models.Invoice.findByPk(payment.invoice_id);
    
    const transaction = await this.models.Payment.sequelize.transaction();
    try {
      // Create Refund Payment record (negative amount)
      const refund = await this.models.Payment.create({
        invoice_id: payment.invoice_id,
        amount: -Math.abs(parseFloat(payment.amount)),
        payment_method_id: payment.payment_method_id,
        payment_status: "REFUNDED",
        reference_number: `REF-${payment.id}`,
        refund_reason: refundReason,
        received_by: userId,
        created_by: userId,
      }, { transaction });

      // Mark original payment as refunded
      await payment.update({ payment_status: "REFUNDED" }, { transaction });

      // Update Invoice Totals
      const newPaidAmount = parseFloat(invoice.paid_amount) - parseFloat(payment.amount);
      const newBalance = parseFloat(invoice.grand_total) - newPaidAmount;
      let newStatus = invoice.status;
      
      if (newPaidAmount <= 0) newStatus = "PENDING";
      else if (newBalance > 0) newStatus = "PARTIALLY_PAID";

      await invoice.update({
        paid_amount: newPaidAmount,
        balance_amount: newBalance,
        status: newStatus,
        updated_by: userId
      }, { transaction });

      // Sync Visit if Consultation
      if (invoice.invoice_type === "CONSULTATION" && invoice.visit_id) {
        await this.models.Visit.update({
          payment_status: newStatus
        }, { where: { id: invoice.visit_id }, transaction });
      }

      await transaction.commit();
      return { refund, invoice };
    } catch (err) {
      await transaction.rollback();
      throw err;
    }
  }

  async getInvoiceDetails(invoiceId) {
    return await this.models.Invoice.findByPk(invoiceId, {
      include: [
        { model: this.models.Patient, as: "patient" },
        { model: this.models.InvoiceItem, as: "items" },
        { model: this.models.Payment, as: "payments" },
        { model: this.models.Receipt, as: "receipts" },
        { 
          model: this.models.Visit, 
          as: "visit",
          include: [{ model: this.models.User, as: "doctor", attributes: ["name"] }]
        }
      ]
    });
  }

  async getPatientBillingHistory(patientId) {
    return await this.models.Invoice.findAll({
      where: { patient_id: patientId },
      include: [
        { model: this.models.InvoiceItem, as: "items" },
        { model: this.models.Payment, as: "payments" }
      ],
      order: [["created_at", "DESC"]]
    });
  }
}

module.exports = BillingService;
