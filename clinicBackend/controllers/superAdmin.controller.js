const bcrypt = require("bcryptjs");
const Clinic = require("../models/clinic.model");
const TenantConnection = require("../models/tenantConnection.model");
const dbManager = require("../utils/dbManager");
const AppError = require("../utils/appError");
const response = require("../utils/response");

const DEFAULT_MODULES = [
  { id: "patients", enabled: true },
  { id: "medical", enabled: true },
  { id: "appointments", enabled: true },
  { id: "billing", enabled: true },
  { id: "pharmacy", enabled: true },
  { id: "laboratory", enabled: true },
  { id: "staff", enabled: true },
  { id: "roles", enabled: true },
  { id: "reports", enabled: true },
  { id: "settings", enabled: true }
];

const VALID_MODULE_IDS = DEFAULT_MODULES.map(m => m.id);

const validateAllowedModules = (modules) => {
  if (!Array.isArray(modules)) {
    throw new AppError("allowed_modules must be an array", 400);
  }
  const seenIds = new Set();
  for (const mod of modules) {
    if (!mod || typeof mod !== "object") {
      throw new AppError("Each module must be an object", 400);
    }
    if (!("id" in mod) || typeof mod.id !== "string") {
      throw new AppError("Each module must have a string id", 400);
    }
    if (!VALID_MODULE_IDS.includes(mod.id)) {
      throw new AppError(`Unknown module id: ${mod.id}`, 400);
    }
    if (seenIds.has(mod.id)) {
      throw new AppError(`Duplicate module id: ${mod.id}`, 400);
    }
    seenIds.add(mod.id);
    if (!("enabled" in mod) || typeof mod.enabled !== "boolean") {
      throw new AppError(`Module ${mod.id} is missing enabled property or enabled is not a boolean`, 400);
    }
  }
};

/**
 * Controller to handle SaaS system-level actions by Super Admin
 */

/**
 * Register a new clinic, provision its database physically, and seed its primary administrator.
 */
exports.registerClinic = async (req, res) => {
  const { 
    name, 
    clinic_code, 
    adminName, 
    adminEmail, 
    adminPassword,
    phone,
    email,
    website,
    licenseNumber,
    shortName,
    description,
    address,
    state,
    city,
    subArea,
    logo,
    loginLogo,
    cover
  } = req.body;

  // 1. Basic validation
  if (!name || !clinic_code || !adminName || !adminEmail || !adminPassword) {
    throw new AppError("All fields (name, clinic_code, adminName, adminEmail, adminPassword) are required.", 400);
  }

  const normalizedCode = clinic_code.toLowerCase().trim();
  const dbName = req.body.db_name ? req.body.db_name.toLowerCase().trim() : `clinic_${normalizedCode}`;
  if (!/^[a-z0-9-]+$/.test(normalizedCode)) {
    throw new AppError("Clinic code must be alphanumeric and can contain hyphens.", 400);
  }

  // 2. Check if the clinic code is already registered in the master DB
  const existingClinic = await Clinic.findOne({
    where: { clinic_code: normalizedCode }
  });

  if (existingClinic) {
    throw new AppError(`Clinic code "${clinic_code}" is already registered.`, 400);
  }

  let allowedModules = req.body.allowed_modules;
  if (allowedModules !== undefined) {
    if (typeof allowedModules === "string") {
      try {
        allowedModules = JSON.parse(allowedModules);
      } catch (err) {
        throw new AppError("Invalid JSON format for allowed_modules.", 400);
      }
    }
    validateAllowedModules(allowedModules);
  } else {
    allowedModules = DEFAULT_MODULES;
  }

  // 3. Create the Clinic record in master DB (id is auto-increment now)
  const newClinic = await Clinic.create({
    name,
    clinic_code: normalizedCode,
    status: true,
    phone,
    email,
    website,
    license_number: licenseNumber,
    short_name: shortName,
    description,
    address,
    state,
    city,
    sub_area: subArea,
    logo,
    login_logo: loginLogo,
    cover_image: cover,
    allowed_modules: allowedModules
  });

  // 4. Create TenantConnection record in master DB
  const dbPasswordPlain = process.env.DB_PASSWORD || "admin123";
  const connection = TenantConnection.build({
    clinic_id: newClinic.id,
    database_name: dbName,
    database_host: process.env.DB_HOST || "localhost",
    database_port: parseInt(process.env.DB_PORT || "5432", 10),
    database_username: process.env.DB_USER || "postgres",
    ssl_enabled: false,
    secret_provider: "LOCAL_DATABASE",
    connection_status: "ACTIVE",
  });

  // Encrypt the database password before saving
  connection.setEncryptedPassword(dbPasswordPlain);
  await connection.save();

  // 5. Provision the physical PostgreSQL database and sync schema tables
  await dbManager.createTenantDatabase(dbName);

  // 6. Seed the default Administrator/Doctor inside the new tenant database
  const tenantConnection = await dbManager.getTenantConnection(dbName);
  
  // Hash the admin's password securely
  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash(adminPassword, salt);

  // Get the Clinic Admin role ID
  const adminRole = await tenantConnection.models.Role.findOne({ where: { name: "Clinic Admin" } });

  const newAdmin = await tenantConnection.models.User.create({
    name: adminName,
    email: adminEmail.toLowerCase().trim(),
    password: passwordHash,
    role: "ROOT",
    role_id: adminRole ? adminRole.id : null,
    status: "ACTIVE"
  });

  // 7. Return successful setup details
  return response.success(res, "Clinic registered and database provisioned successfully.", {
    clinic: {
      id: newClinic.id,
      name: newClinic.name,
      clinic_code: newClinic.clinic_code,
      status: newClinic.status
    },
    connection: {
      id: connection.id,
      database_name: connection.database_name,
      database_host: connection.database_host,
      database_port: connection.database_port,
      database_username: connection.database_username,
      connection_status: connection.connection_status
    },
    admin: {
      id: newAdmin.id,
      name: newAdmin.name,
      email: newAdmin.email,
      role: newAdmin.role,
      status: newAdmin.status
    }
  }, 201);
};

/**
 * Retrieve all registered clinics from the Master DB (including their connection info without credentials)
 */
exports.getClinics = async (req, res) => {
  const clinics = await Clinic.findAll({
    include: [{
      model: TenantConnection,
      as: "connection",
      attributes: ["id", "database_name", "database_host", "database_port", "database_username", "connection_status"]
    }],
    order: [["created_at", "DESC"]]
  });
  return response.success(res, "Clinics retrieved successfully.", clinics);
};

/**
 * Verify a single clinic by its clinic_code.
 * Used on the login page — only fetches the matching clinic, NOT all.
 */
exports.verifyClinicByCode = async (req, res) => {
  const code = req.params.code?.toLowerCase().trim();
  if (!code) throw new AppError("Clinic code is required.", 400);

  const clinic = await Clinic.findOne({
    where: { clinic_code: code },
    attributes: ["id", "name", "clinic_code", "short_name", "phone", "email", "status", "logo", "login_logo", "city", "state", "allowed_modules"],
  });

  if (!clinic) {
    throw new AppError(`Clinic code "${code}" does not exist.`, 404);
  }

  if (clinic.status === false || clinic.status === 0 || clinic.status === "INACTIVE" || clinic.status === "SUSPENDED") {
    throw new AppError("This clinic is currently inactive. Please contact your administrator.", 403);
  }

  return response.success(res, "Clinic verified.", {
    id: clinic.id,
    name: clinic.name,
    clinic_code: clinic.clinic_code,
    short_name: clinic.short_name,
    phone: clinic.phone,
    email: clinic.email,
    logo: clinic.logo,
    login_logo: clinic.login_logo,
    city: clinic.city,
    state: clinic.state,
    allowed_modules: clinic.allowed_modules || DEFAULT_MODULES,
  });
};

/**
 * Update an existing clinic's details
 */
exports.updateClinic = async (req, res) => {
  const { id } = req.params;
  const { 
    name, 
    status,
    phone,
    email,
    website,
    licenseNumber,
    shortName,
    description,
    address,
    state,
    city,
    subArea,
    logo,
    loginLogo,
    cover,
    allowed_modules
  } = req.body;

  const clinic = await Clinic.findByPk(id);
  if (!clinic) {
    throw new AppError("Clinic not found", 404);
  }

  let validatedModules;
  if (allowed_modules !== undefined) {
    validatedModules = allowed_modules;
    if (typeof validatedModules === "string") {
      try {
        validatedModules = JSON.parse(validatedModules);
      } catch (err) {
        throw new AppError("Invalid JSON format for allowed_modules.", 400);
      }
    }
    validateAllowedModules(validatedModules);
  }

  if (name !== undefined) clinic.name = name;
  if (status !== undefined) clinic.status = status;
  if (phone !== undefined) clinic.phone = phone;
  if (email !== undefined) clinic.email = email;
  if (website !== undefined) clinic.website = website;
  if (licenseNumber !== undefined) clinic.license_number = licenseNumber;
  if (shortName !== undefined) clinic.short_name = shortName;
  if (description !== undefined) clinic.description = description;
  if (address !== undefined) clinic.address = address;
  if (state !== undefined) clinic.state = state;
  if (city !== undefined) clinic.city = city;
  if (subArea !== undefined) clinic.sub_area = subArea;
  if (logo !== undefined) clinic.logo = logo;
  if (loginLogo !== undefined) clinic.login_logo = loginLogo;
  if (cover !== undefined) clinic.cover_image = cover;
  if (allowed_modules !== undefined) clinic.allowed_modules = validatedModules;

  await clinic.save();
  return response.success(res, "Clinic updated successfully.", clinic);
};

/**
 * Toggle the status of a clinic (ACTIVE/INACTIVE)
 */
exports.toggleClinicStatus = async (req, res) => {
  const { id } = req.params;

  const clinic = await Clinic.findByPk(id);
  if (!clinic) {
    throw new AppError("Clinic not found", 404);
  }

  // Toggle boolean status
  clinic.status = !clinic.status;
  await clinic.save();

  return response.success(res, `Clinic status changed to ${clinic.status ? 'Active' : 'Inactive'}.`, clinic);
};
