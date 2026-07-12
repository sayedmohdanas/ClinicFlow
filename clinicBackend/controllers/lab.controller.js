const response = require("../utils/response");
const AppError = require("../utils/AppError");
const BillingService = require("../services/billing.service");
const { Op } = require("sequelize");

exports.getPendingOrders = async (req, res) => {
  const { VisitLabOrder, Patient, Visit, LabTestMaster, ClinicBillingSettings, InvoiceItem } = req.models;
  const search = req.query.search;
  const dateFilter = req.query.date;
  
  // Get lab_queue_days from clinic settings
  let lab_queue_days = 7;
  const settings = await ClinicBillingSettings.findOne();
  if (settings && settings.lab_queue_days) {
    lab_queue_days = settings.lab_queue_days;
  }

  let whereClause = {
    status: ['REQUESTED', 'SAMPLE_COLLECTED', 'IN_PROGRESS']
  };

  let patientWhere = {};

  if (search) {
    // If search is provided, bypass date filter and search by name/phone/patient_code
    patientWhere = {
      [Op.or]: [
        { name: { [Op.iLike]: `%${search}%` } },
        { phone: { [Op.iLike]: `%${search}%` } },
        { patient_code: { [Op.iLike]: `%${search}%` } }
      ]
    };
  } else {
    if (dateFilter) {
      const startOfDay = new Date(dateFilter);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(dateFilter);
      endOfDay.setHours(23, 59, 59, 999);
      whereClause.created_at = { [Op.between]: [startOfDay, endOfDay] };
    } else {
      // Default filter: last X days
      const dateThreshold = new Date();
      dateThreshold.setDate(dateThreshold.getDate() - lab_queue_days);
      whereClause.created_at = {
        [Op.gte]: dateThreshold
      };
    }
  }

  const orders = await VisitLabOrder.findAll({
    where: whereClause,
    include: [
      { 
        model: Visit, 
        as: 'visit',
        required: true,
        include: [
          { 
            model: Patient, 
            as: 'patient', 
            attributes: ['id', 'name', 'phone', 'patient_code'],
            where: Object.keys(patientWhere).length > 0 ? patientWhere : undefined,
            required: Object.keys(patientWhere).length > 0
          },
          {
            model: req.models.User,
            as: 'doctor',
            attributes: ['id', 'name']
          }
        ]
      },
      { model: LabTestMaster, as: 'lab_test', attributes: ['id', 'name', 'default_price'] }
    ],
    order: [['created_at', 'DESC']]
  });
  const orderIds = orders.map(o => o.id);
  const billedItems = await InvoiceItem.findAll({
    where: { item_type: 'LAB', item_id: { [Op.in]: orderIds } },
    include: [{ model: req.models.Invoice, as: 'invoice', attributes: ['id', 'status'] }]
  });
  
  const billedMap = new Map();
  billedItems.forEach(b => {
    billedMap.set(b.item_id, {
      invoice_id: b.invoice?.id,
      invoice_status: b.invoice?.status
    });
  });

  const ordersWithBilling = orders.map(o => {
    const billData = billedMap.get(o.id);
    return {
      ...o.toJSON(),
      is_billed: !!billData,
      invoice_id: billData?.invoice_id,
      invoice_status: billData?.invoice_status
    };
  });

  return response.success(res, "Pending lab orders fetched successfully", ordersWithBilling);
};

exports.getPatientLabOrders = async (req, res) => {
  const { patient_id } = req.query;
  if (!patient_id) {
    throw new AppError("Patient ID is required", 400);
  }
  
  const { VisitLabOrder, Patient, Visit, LabTestMaster } = req.models;

  const orders = await VisitLabOrder.findAll({
    where: { patient_id },
    include: [
      { model: Visit, as: 'visit' },
      { model: LabTestMaster, as: 'lab_test' }
    ],
    order: [['created_at', 'DESC']]
  });

  return response.success(res, "Patient lab orders fetched successfully", orders);
};

exports.collectSample = async (req, res) => {
  const { id } = req.params;
  const { VisitLabOrder } = req.models;

  const order = await VisitLabOrder.findByPk(id);
  if (!order) throw new AppError("Lab order not found", 404);

  if (order.status !== "REQUESTED") {
    throw new AppError(`Cannot collect sample. Current status is ${order.status}`, 400);
  }

  await order.update({ status: "SAMPLE_COLLECTED", updated_by: req.user.id });

  return response.success(res, "Sample collected successfully", order);
};

exports.processTest = async (req, res) => {
  const { id } = req.params;
  const { VisitLabOrder } = req.models;

  const order = await VisitLabOrder.findByPk(id);
  if (!order) throw new AppError("Lab order not found", 404);

  if (order.status !== "SAMPLE_COLLECTED") {
    throw new AppError(`Cannot start processing. Current status is ${order.status}`, 400);
  }

  await order.update({ status: "IN_PROGRESS", updated_by: req.user.id });

  return response.success(res, "Test processing started", order);
};

exports.uploadReport = async (req, res) => {
  const { id } = req.params;
  const { remarks, report_file, report_source } = req.body;
  const { VisitLabOrder } = req.models;

  const order = await VisitLabOrder.findByPk(id);
  if (!order) throw new AppError("Lab order not found", 404);

  await order.update({ 
    status: "COMPLETED", 
    report_file: report_file || null,
    remarks: remarks || order.remarks,
    report_uploaded_by: req.user.id,
    report_uploaded_at: new Date(),
    updated_by: req.user.id 
  });

  return response.success(res, "Report uploaded and order completed.", order);
};

exports.getAllReports = async (req, res) => {
  const { VisitLabOrder, Patient, Visit, LabTestMaster } = req.models;

  const reports = await VisitLabOrder.findAll({
    where: { 
      status: ['COMPLETED']
    },
    include: [
      { 
        model: Visit, 
        as: 'visit',
        include: [{ model: Patient, as: 'patient', attributes: ['id', 'name', 'phone'] }]
      },
      { model: LabTestMaster, as: 'lab_test', attributes: ['id', 'name'] }
    ],
    order: [['report_uploaded_at', 'DESC'], ['created_at', 'DESC']]
  });

  return response.success(res, "Completed lab reports fetched successfully", reports);
};

exports.generateInvoice = async (req, res) => {
  const { lab_order_ids } = req.body;
  if (!lab_order_ids || !lab_order_ids.length) {
    throw new AppError("No lab orders provided for invoice", 400);
  }

  const { VisitLabOrder, Visit, Patient, LabTestMaster, InvoiceItem } = req.models;
  const orders = await VisitLabOrder.findAll({
    where: { id: { [Op.in]: lab_order_ids } },
    include: [
      { model: Visit, as: 'visit' },
      { model: LabTestMaster, as: 'lab_test' }
    ]
  });

  if (!orders.length) throw new AppError("Lab orders not found", 404);

  // Check if any are already billed
  const existingBills = await InvoiceItem.findOne({
    where: { item_type: 'LAB', item_id: { [Op.in]: lab_order_ids } }
  });
  if (existingBills) {
    throw new AppError("One or more selected lab orders have already been billed.", 400);
  }

  // Group by visit to ensure they belong to same visit
  const visitId = orders[0].visit_id;
  if (orders.some(o => o.visit_id !== visitId)) {
    throw new AppError("Cannot generate single invoice for tests from different visits", 400);
  }

  const getBillingService = (req) => {
    const BillingService = require("../services/billing.service");
    return new BillingService(req.models);
  };

  const invoice = await getBillingService(req).createLabInvoice(
    orders[0].patient_id,
    visitId,
    lab_order_ids,
    req.user.id
  );

  return response.success(res, "Lab Invoice generated successfully", { invoice_id: invoice.id });
};

exports.getOrderById = async (req, res) => {
  const { id } = req.params;
  const { VisitLabOrder, Patient, Visit, LabTestMaster } = req.models;
  const AppError = require("../utils/AppError");

  const order = await VisitLabOrder.findByPk(id, {
    include: [
      { 
        model: Visit, 
        as: 'visit',
        include: [{ model: Patient, as: 'patient' }]
      },
      { model: LabTestMaster, as: 'lab_test' }
    ]
  });

  if (!order) throw new AppError("Lab order not found", 404);

  return require("../utils/response").success(res, "Lab order fetched successfully", order);
};
