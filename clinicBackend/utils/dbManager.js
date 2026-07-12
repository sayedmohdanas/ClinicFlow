const { Sequelize } = require("sequelize");
const masterSequelize = require("../config/db.config");

// Blueprints
const userBlueprint = require("../models/user.model");
const patientBlueprint = require("../models/patient.model");
const patientDocumentBlueprint = require("../models/patient_document.model");
const medicineBlueprint = require("../models/medicine.model");
const prescriptionBlueprint = require("../models/prescription.model");
const appointmentBlueprint = require("../models/appointment.model");
const dailyCounterBlueprint = require("../models/daily_counter.model");
const visitBlueprint = require("../models/visit.model");
const opdQueueBlueprint = require("../models/opd_queue.model");
const patientMedicalSummaryBlueprint = require("../models/patient_medical_summary.model");
const staffProfileBlueprint = require("../models/staff_profile.model");
const roleBlueprint = require("../models/role.model");
const invoiceBlueprint = require("../models/invoice.model");
const invoiceItemBlueprint = require("../models/invoice_item.model");
const paymentBlueprint = require("../models/payment.model");
const vitalTypeBlueprint = require("../models/vital_type.model");
const visitVitalBlueprint = require("../models/visit_vital.model");
const labTestMasterBlueprint = require("../models/lab_test_master.model");
const visitLabOrderBlueprint = require("../models/visit_lab_order.model");
const procedureMasterBlueprint = require("../models/procedure_master.model");
const visitProcedureBlueprint = require("../models/visit_procedure.model");
const clinicBillingSettingsBlueprint = require("../models/clinic_billing_settings.model");
const paymentMethodBlueprint = require("../models/payment_method.model");
const receiptBlueprint = require("../models/receipt.model");
const consultationServiceBlueprint = require("../models/consultation_service.model");
// Connection Map to cache tenant connections
const connectionMap = new Map();

/**
 * Connect to a specific tenant's database dynamically (Async)
 * @param {string} dbName - The name of the tenant's physical database
 * @returns {Promise<object>} The Sequelize connection and its defined models
 */
const getTenantConnection = async (dbName) => {
  if (connectionMap.has(dbName)) {
    return connectionMap.get(dbName);
  }

  // Defer require to avoid circular dependency
  const TenantConnection = require("../models/tenantConnection.model");

  // Query master registry with password scope
  const config = await TenantConnection.scope("withPassword").findOne({
    where: { database_name: dbName, deleted_at: null }
  });

  if (!config) {
    throw new Error(`No tenant connection configuration found for database: ${dbName}`);
  }

  // Decrypt DB password
  const dbPassword = config.getDecryptedPassword();

  console.log(`[dbManager] Creating connection pool for database: ${dbName} at ${config.database_host}`);

  // Establish connection to tenant database
  const sequelize = new Sequelize(
    dbName,
    config.database_username,
    dbPassword,
    {
      host: config.database_host,
      port: config.database_port,
      dialect: "postgres",
      logging: false,
      pool: {
        max: 5,
        min: 0,
        acquire: 30000,
        idle: 10000,
      },
      dialectOptions: config.ssl_enabled ? {
        ssl: {
          require: true,
          rejectUnauthorized: false
        }
      } : {}
    }
  );

  // Define models on this connection using blueprints
  const Role = sequelize.define("Role", roleBlueprint, {
    tableName: "roles",
    timestamps: true,
    paranoid: true,
    underscored: true
  });

  const User = sequelize.define("User", userBlueprint, { 
    tableName: "users", 
    timestamps: true, 
    paranoid: true,
    underscored: true 
  });
  
  const Patient = sequelize.define("Patient", patientBlueprint, { 
    tableName: "patients", 
    timestamps: true, 
    paranoid: true,
    underscored: true 
  });
  
  const PatientDocument = sequelize.define("PatientDocument", patientDocumentBlueprint, {
    tableName: "patient_documents",
    timestamps: true,
    underscored: true
  });
  
  const PatientMedicalSummary = sequelize.define("PatientMedicalSummary", patientMedicalSummaryBlueprint, { 
    tableName: "patient_medical_summaries", 
    timestamps: true, 
    underscored: true 
  });
  
  const StaffProfile = sequelize.define("StaffProfile", staffProfileBlueprint, {
    tableName: "staff_profiles",
    timestamps: true,
    paranoid: true,
    underscored: true
  });
  
  const Medicine = sequelize.define("Medicine", medicineBlueprint, {
    tableName: "medicines",
    timestamps: true,
    paranoid: true,
    underscored: true,
    indexes: [
      { fields: ['name'] },
      { fields: ['generic_name'] },
      { fields: ['manufacturer_name'] }
    ]
  });
  
  const Prescription = sequelize.define("Prescription", prescriptionBlueprint, { 
    tableName: "prescriptions", 
    timestamps: true, 
    paranoid: true,
    underscored: true 
  });

  const Appointment = sequelize.define("Appointment", appointmentBlueprint, { 
    tableName: "appointments", 
    timestamps: true, 
    paranoid: true,
    underscored: true 
  });

  const DailyCounter = sequelize.define("DailyCounter", dailyCounterBlueprint, {
    tableName: "daily_counters",
    timestamps: false,
    underscored: true
  });

  const Visit = sequelize.define("Visit", visitBlueprint, {
    tableName: "visits",
    timestamps: true,
    paranoid: true,
    underscored: true
  });

  const OPDQueue = sequelize.define("OPDQueue", opdQueueBlueprint, {
    tableName: "opd_queue",
    timestamps: true,
    underscored: true
  });

  const Invoice = sequelize.define("Invoice", invoiceBlueprint, {
    tableName: "invoices",
    timestamps: true,
    underscored: true
  });

  const InvoiceItem = sequelize.define("InvoiceItem", invoiceItemBlueprint, {
    tableName: "invoice_items",
    timestamps: false,
    underscored: true
  });

  const Payment = sequelize.define("Payment", paymentBlueprint, {
    tableName: "payments",
    timestamps: true,
    underscored: true
  });

  const VitalType = sequelize.define("VitalType", vitalTypeBlueprint, {
    tableName: "vital_types",
    timestamps: false,
    underscored: true
  });

  const VisitVital = sequelize.define("VisitVital", visitVitalBlueprint, {
    tableName: "visit_vitals",
    timestamps: false,
    underscored: true
  });

  const LabTestMaster = sequelize.define("LabTestMaster", labTestMasterBlueprint, {
    tableName: "lab_test_masters",
    timestamps: true,
    underscored: true,
    indexes: [
      { fields: ['name'] },
      { fields: ['code'] }
    ]
  });

  const VisitLabOrder = sequelize.define("VisitLabOrder", visitLabOrderBlueprint, {
    tableName: "visit_lab_orders",
    timestamps: true,
    underscored: true
  });

  const ProcedureMaster = sequelize.define("ProcedureMaster", procedureMasterBlueprint, {
    tableName: "procedure_masters",
    timestamps: true,
    underscored: true,
    indexes: [
      { fields: ['name'] }
    ]
  });

  const ConsultationService = sequelize.define("ConsultationService", consultationServiceBlueprint, {
    tableName: "consultation_services",
    timestamps: true,
    underscored: true,
    indexes: [
      { fields: ['name'] }
    ]
  });

  const VisitProcedure = sequelize.define("VisitProcedure", visitProcedureBlueprint, {
    tableName: "visit_procedures",
    timestamps: true,
    underscored: true
  });

  const ClinicBillingSettings = sequelize.define("ClinicBillingSettings", clinicBillingSettingsBlueprint, {
    tableName: "clinic_billing_settings",
    timestamps: false,
    underscored: true
  });

  const PaymentMethod = sequelize.define("PaymentMethod", paymentMethodBlueprint, {
    tableName: "payment_methods",
    timestamps: false,
    underscored: true
  });

  const Receipt = sequelize.define("Receipt", receiptBlueprint, {
    tableName: "receipts",
    timestamps: true,
    underscored: true
  });

  // Define relationships

  // Roles <-> Users
  Role.hasMany(User, { foreignKey: "role_id", as: "users" });
  User.belongsTo(Role, { foreignKey: "role_id", as: "role_info" });

  // Users (Doctors) relationships
  User.hasMany(Appointment, { foreignKey: "doctor_id", as: "appointments" });
  Appointment.belongsTo(User, { foreignKey: "doctor_id", as: "doctor" });

  User.hasMany(Visit, { foreignKey: "doctor_id", as: "visits" });
  Visit.belongsTo(User, { foreignKey: "doctor_id", as: "doctor" });

  User.hasMany(OPDQueue, { foreignKey: "doctor_id", as: "queues" });
  OPDQueue.belongsTo(User, { foreignKey: "doctor_id", as: "doctor" });

  // Patient relationships
  Patient.hasMany(Appointment, { foreignKey: "patient_id", as: "appointments" });
  Appointment.belongsTo(Patient, { foreignKey: "patient_id", as: "patient" });

  Patient.hasMany(PatientDocument, { foreignKey: "patient_id", as: "documents", onDelete: "CASCADE" });
  PatientDocument.belongsTo(Patient, { foreignKey: "patient_id", as: "patient" });

  User.hasOne(StaffProfile, { foreignKey: "user_id", as: "staff_profile", onDelete: "CASCADE" });
  StaffProfile.belongsTo(User, { foreignKey: "user_id", as: "user" });

  Patient.hasMany(Visit, { foreignKey: "patient_id", as: "visits" });
  Visit.belongsTo(Patient, { foreignKey: "patient_id", as: "patient" });

  Patient.hasMany(OPDQueue, { foreignKey: "patient_id", as: "queues" });
  OPDQueue.belongsTo(Patient, { foreignKey: "patient_id", as: "patient" });

  Patient.hasOne(PatientMedicalSummary, { foreignKey: "patient_id", as: "medical_summary" });
  PatientMedicalSummary.belongsTo(Patient, { foreignKey: "patient_id", as: "patient" });

  // Visit relationships
  Appointment.hasOne(Visit, { foreignKey: "appointment_id", as: "visit" });
  Visit.belongsTo(Appointment, { foreignKey: "appointment_id", as: "appointment" });

  Visit.hasOne(OPDQueue, { foreignKey: "visit_id", as: "queue" });
  OPDQueue.belongsTo(Visit, { foreignKey: "visit_id", as: "visit" });

  // Prescriptions now link to Visits, not Patients
  Visit.hasMany(Prescription, { foreignKey: "visit_id", as: "prescriptions", onDelete: "CASCADE" });
  Prescription.belongsTo(Visit, { foreignKey: "visit_id", as: "visit" });

  Medicine.hasMany(Prescription, { foreignKey: "medicine_id", as: "prescriptions" });
  Prescription.belongsTo(Medicine, { foreignKey: "medicine_id", as: "medicine" });

  // Billing relationships
  Visit.hasMany(Invoice, { foreignKey: "visit_id", as: "invoices" });
  Invoice.belongsTo(Visit, { foreignKey: "visit_id", as: "visit" });

  Patient.hasMany(Invoice, { foreignKey: "patient_id", as: "invoices" });
  Invoice.belongsTo(Patient, { foreignKey: "patient_id", as: "patient" });

  Invoice.hasMany(InvoiceItem, { foreignKey: "invoice_id", as: "items", onDelete: "CASCADE" });
  InvoiceItem.belongsTo(Invoice, { foreignKey: "invoice_id", as: "invoice" });

  Invoice.hasMany(Payment, { foreignKey: "invoice_id", as: "payments" });
  Payment.belongsTo(Invoice, { foreignKey: "invoice_id", as: "invoice" });

  Patient.hasMany(Payment, { foreignKey: "patient_id", as: "payments" });
  Payment.belongsTo(Patient, { foreignKey: "patient_id", as: "patient" });

  PaymentMethod.hasMany(Payment, { foreignKey: "payment_method_id", as: "payments" });
  Payment.belongsTo(PaymentMethod, { foreignKey: "payment_method_id", as: "payment_method" });

  Payment.hasOne(Receipt, { foreignKey: "payment_id", as: "receipt" });
  Receipt.belongsTo(Payment, { foreignKey: "payment_id", as: "payment" });

  Invoice.hasMany(Receipt, { foreignKey: "invoice_id", as: "receipts" });
  Receipt.belongsTo(Invoice, { foreignKey: "invoice_id", as: "invoice" });

  Patient.hasMany(Receipt, { foreignKey: "patient_id", as: "receipts" });
  Receipt.belongsTo(Patient, { foreignKey: "patient_id", as: "patient" });

  // Vitals relationships
  Visit.hasMany(VisitVital, { foreignKey: "visit_id", as: "vitals", onDelete: "CASCADE" });
  VisitVital.belongsTo(Visit, { foreignKey: "visit_id", as: "visit" });

  VitalType.hasMany(VisitVital, { foreignKey: "vital_type_id", as: "visit_vitals" });
  VisitVital.belongsTo(VitalType, { foreignKey: "vital_type_id", as: "vital_type" });

  // Lab Tests relationships
  Visit.hasMany(VisitLabOrder, { foreignKey: "visit_id", as: "lab_tests", onDelete: "CASCADE" });
  VisitLabOrder.belongsTo(Visit, { foreignKey: "visit_id", as: "visit" });

  LabTestMaster.hasMany(VisitLabOrder, { foreignKey: "lab_test_id", as: "visit_lab_orders" });
  VisitLabOrder.belongsTo(LabTestMaster, { foreignKey: "lab_test_id", as: "lab_test" });

  // Procedures relationships
  Visit.hasMany(VisitProcedure, { foreignKey: "visit_id", as: "procedures", onDelete: "CASCADE" });
  VisitProcedure.belongsTo(Visit, { foreignKey: "visit_id", as: "visit" });

  ProcedureMaster.hasMany(VisitProcedure, { foreignKey: "procedure_id", as: "visit_procedures" });
  VisitProcedure.belongsTo(ProcedureMaster, { foreignKey: "procedure_id", as: "procedure" });

  const tenantConnection = {
    sequelize,
    models: {
      Role,
      User,
      Patient,
      PatientDocument,
      Medicine,
      Prescription,
      Appointment,
      DailyCounter,
      Visit,
      OPDQueue,
      PatientMedicalSummary,
      StaffProfile,
      Invoice,
      InvoiceItem,
      Payment,
      VitalType,
      VisitVital,
      LabTestMaster,
      VisitLabOrder,
      ProcedureMaster,
      VisitProcedure,
      ConsultationService,
      ClinicBillingSettings,
      PaymentMethod,
      Receipt,
    },
  };

  console.log(`[dbManager] Initializing ENUMs for: "${dbName}"...`);
  await tenantConnection.sequelize.query(`
    DO $$
    BEGIN
        IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'user_status') THEN
            CREATE TYPE user_status AS ENUM ('ACTIVE', 'BLOCKED', 'DISABLED', 'DELETED');
        END IF;
    END$$;
  `);

  // Auto-sync enum changes (basic check)
  try {
    console.log(`[dbManager] Auto-syncing tables for: "${dbName}"...`);
    await sequelize.sync({ alter: true });
    console.log(`[dbManager] Tables synced successfully for: "${dbName}".`);
  } catch (err) {
    console.error(`[dbManager] Error syncing tables for ${dbName}:`, err);
  }

  // Seed default roles after tables are synced
  await seedDefaultRoles(tenantConnection.models);
  await seedDefaultMasters(tenantConnection.models);

  connectionMap.set(dbName, tenantConnection);
  return tenantConnection;
};

/**
 * Programmatically create a physical PostgreSQL database for a new tenant clinic
 * @param {string} dbName - The target database name
 */
const createTenantDatabase = async (dbName) => {
  try {
    console.log(`[dbManager] Checking if database "${dbName}" already exists...`);

    // Check if the database already exists in PostgreSQL
    const [results] = await masterSequelize.query(
      `SELECT 1 FROM pg_database WHERE datname = '${dbName}'`
    );

    if (results.length > 0) {
      console.log(`[dbManager] Database "${dbName}" already exists. Connecting to it...`);
    } else {
      console.log(`[dbManager] Creating physical database: "${dbName}"...`);
      await masterSequelize.query(`CREATE DATABASE "${dbName}"`);
      console.log(`[dbManager] Database "${dbName}" created successfully.`);

      // Wait for PostgreSQL catalog updates
      await new Promise((resolve) => setTimeout(resolve, 500));
    }

    // Resolve tenant connection (this will automatically inject ENUMs and sync tables)
    const tenantConnection = await getTenantConnection(dbName);
    
    return tenantConnection;
  } catch (error) {
    console.error(`Error creating tenant database "${dbName}":`, error);
    throw error;
  }
};

/**
 * Seed default roles for a tenant database
 */
const seedDefaultRoles = async (models) => {
  const { Role, User } = models;
  
  const { MODULE_PERMISSIONS } = require("../constants/permissions");
  
  // All permissions for Clinic Admin
  const allPermissions = Object.entries(MODULE_PERMISSIONS).reduce((acc, [mod, actions]) => {
    acc[mod] = actions;
    return acc;
  }, {});

  const defaultRoles = [
    {
      name: "Clinic Admin",
      description: "Full access to all enabled modules. Immutable role.",
      permissions: allPermissions,
      is_system: true
    },
    {
      name: "Doctor",
      description: "Standard doctor role with full clinical access.",
      permissions: {
        patients: ['view', 'create', 'update', 'delete'],
        appointments: ['view', 'create', 'update', 'delete'],
        medical: ['view', 'create', 'update', 'delete'],
        inventory: ['view', 'create', 'update'],
        billing: ['view', 'create', 'update'],
        queue: ['view', 'add', 'call', 'update'],
        reports: ['view'],
        staff: ['view', 'create', 'update', 'delete'],
        roles: ['view', 'create', 'update', 'delete'],
        settings: ['view', 'update'],
        master: ['view', 'create', 'update', 'delete']
      },
      is_system: true
    },
    {
      name: "Receptionist",
      description: "Front desk staff role.",
      permissions: {
        patients: ['view', 'create', 'update'],
        appointments: ['view', 'create', 'update'],
        billing: ['view', 'create'],
        queue: ['view', 'add', 'update']
      },
      is_system: true
    },
    {
      name: "Pharmacist",
      description: "Manages inventory and dispenses medicine.",
      permissions: {
        inventory: ['view', 'create', 'update', 'delete'],
        billing: ['view', 'create'],
        medical: ['view']
      },
      is_system: true
    },
    {
      name: "Laboratory",
      description: "Manages lab tests and reports.",
      permissions: {
        patients: ['view'],
        medical: ['view']
      },
      is_system: true
    },
    {
      name: "Accountant",
      description: "Manages billing and financial reports.",
      permissions: {
        billing: ['view', 'create', 'update', 'delete'],
        reports: ['view']
      },
      is_system: true
    }
  ];

  for (const roleDef of defaultRoles) {
    let [role, created] = await Role.findOrCreate({
      where: { name: roleDef.name },
      defaults: roleDef
    });

    // If Clinic Admin permissions somehow got corrupted or changed, force reset them to ensure lockout never happens
    if (!created && role.name === "Clinic Admin") {
      role.permissions = allPermissions;
      role.is_system = true;
      await role.save();
    }
    
    // Also force sync Doctor role to ensure it has owner-level privileges across core modules
    if (!created && role.name === "Doctor") {
      role.permissions = roleDef.permissions;
      await role.save();
    }
  }

  // Migrate existing users without a role_id
  const users = await User.findAll({ where: { role_id: null } });
  for (const u of users) {
    let mapTo = "Doctor";
    if (u.role === "ROOT") mapTo = "Clinic Admin";
    else if (u.role === "RECEPTIONIST") mapTo = "Receptionist";
    else if (u.role === "PHARMACIST") mapTo = "Pharmacist";
    else if (u.role === "NURSE") mapTo = "Receptionist"; // map legacy nurse to receptionist for now
    else if (u.role === "LAB_TECHNICIAN") mapTo = "Laboratory";
    else if (u.role === "ACCOUNTANT") mapTo = "Accountant";

    const targetRole = await Role.findOne({ where: { name: mapTo } });
    if (targetRole) {
      u.role_id = targetRole.id;
      await u.save();
    }
  }
};

const seedDefaultMasters = async (models) => {
  const { VitalType, LabTestMaster, ProcedureMaster, Medicine, ConsultationService } = models;
  
  const defaultVitals = [
    { name: "Blood Pressure", unit: "mmHg", category: "General", is_reception_vital: true },
    { name: "Pulse", unit: "bpm", category: "General", is_reception_vital: true },
    { name: "Temperature", unit: "°F", category: "General", is_reception_vital: true },
    { name: "Weight", unit: "kg", category: "General", is_reception_vital: true },
    { name: "Height", unit: "cm", category: "General", is_reception_vital: false },
    { name: "BMI", unit: "kg/m²", category: "General", is_reception_vital: false },
    { name: "SpO2", unit: "%", category: "General", is_reception_vital: true },
    { name: "Respiratory Rate", unit: "breaths/min", category: "General", is_reception_vital: false },
    { name: "Blood Sugar Fasting", unit: "mg/dL", category: "Diabetes", is_reception_vital: true },
    { name: "Blood Sugar Random", unit: "mg/dL", category: "Diabetes", is_reception_vital: true },
    { name: "HbA1c", unit: "%", category: "Diabetes", is_reception_vital: false },
  ];

  for (const vital of defaultVitals) {
    await VitalType.findOrCreate({ where: { name: vital.name }, defaults: vital });
  }

  const defaultLabs = [
    { name: "CBC", code: "CBC01", default_price: 300, display_order: 1 },
    { name: "Blood Sugar", code: "BS01", default_price: 150, display_order: 2 },
    { name: "LFT", code: "LFT01", default_price: 600, display_order: 3 },
    { name: "KFT", code: "KFT01", default_price: 600, display_order: 4 },
    { name: "Vitamin D", code: "VITD", default_price: 1200, display_order: 5 },
  ];

  for (const lab of defaultLabs) {
    await LabTestMaster.findOrCreate({ where: { name: lab.name }, defaults: lab });
  }

  const defaultProcedures = [
    { name: "ECG", default_price: 250, display_order: 1 },
    { name: "Nebulization", default_price: 150, display_order: 2 },
    { name: "Dressing", default_price: 100, display_order: 3 }
  ];

  for (const proc of defaultProcedures) {
    await ProcedureMaster.findOrCreate({ where: { name: proc.name }, defaults: proc });
  }

  const defaultMedicines = [
    { name: "Paracetamol", strength: "500mg", default_price: 2.00, stock: 1000, display_order: 1 },
    { name: "Azithromycin", strength: "250mg", default_price: 15.00, stock: 300, display_order: 2 },
    { name: "Pantoprazole", strength: "40mg", default_price: 4.00, stock: 700, display_order: 3 }
  ];

  for (const med of defaultMedicines) {
    await Medicine.findOrCreate({ where: { name: med.name }, defaults: med });
  }

  const defaultConsultationServices = [
    { name: "New Consultation", default_price: 500, display_order: 1 },
    { name: "Follow-up", default_price: 200, display_order: 2 },
    { name: "Emergency", default_price: 800, display_order: 3 }
  ];

  for (const cs of defaultConsultationServices) {
    await ConsultationService.findOrCreate({ where: { name: cs.name }, defaults: cs });
  }

  const { ClinicBillingSettings, PaymentMethod } = models;

  // Seed Default Clinic Billing Settings
  const defaultSettings = {
    default_consultation_fee: 500,
    follow_up_enabled: true,
    follow_up_days: 7,
    follow_up_fee_type: 'FREE',
    follow_up_fee_value: 0,
    payment_timing: 'BEFORE_CONSULTATION',
    allow_unpaid_queue: false, // Set to false to test strict queue blocking
    currency: 'INR',
    invoice_prefix: 'INV',
    receipt_prefix: 'REC',
    tax_percentage: 0,
    enable_pharmacy: true,
    medicine_billing: 'PRESCRIPTION_ONLY',
    enable_lab: true,
    lab_billing: 'IN_HOUSE'
  };

  const existingSettings = await ClinicBillingSettings.findOne();
  if (!existingSettings) {
    await ClinicBillingSettings.create(defaultSettings);
  }

  // Seed Default Payment Methods
  const defaultPaymentMethods = [
    { name: 'CASH', enabled: true, display_order: 1 },
    { name: 'CARD', enabled: true, display_order: 2 },
    { name: 'UPI', enabled: true, display_order: 3 },
    { name: 'BANK_TRANSFER', enabled: true, display_order: 4 }
  ];

  for (const pm of defaultPaymentMethods) {
    await PaymentMethod.findOrCreate({ where: { name: pm.name }, defaults: pm });
  }
};

module.exports = {
  getTenantConnection,
  createTenantDatabase,
  connectionMap,
};
