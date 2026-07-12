const bcrypt = require("bcryptjs");
const AppError = require("../utils/appError");
const response = require("../utils/response");

/**
 * Controller to manage staff in a clinic
 */

exports.getStaff = async (req, res) => {
  const { User, StaffProfile, Role } = req.models;

  // Fetch all users that are not Clinic Admin or ROOT
  const staffList = await User.findAll({
    attributes: { exclude: ["password"] },
    include: [
      { model: StaffProfile, as: "staff_profile" },
      { model: Role, as: "role_info" }
    ],
    order: [["createdAt", "DESC"]]
  });

  // Filter out Clinic Admin manually for now, or use where on included Role
  const filteredStaff = staffList.filter(u => u.role_info?.name !== 'Clinic Admin' && u.role_info?.name !== 'ROOT');

  return response.success(res, "Staff retrieved successfully.", filteredStaff);
};

exports.createStaff = async (req, res) => {
  const { 
    firstName, lastName, email, loginEmail, loginPassword, role_id, 
    canLogin, department, qualification, specialization,
    registrationNo, experience, joinDate, shift, salary,
    salaryType, dob, gender, bloodGroup, phone, altPhone,
    aadhaar, address, city, state, pincode,
    emergencyContact, emergencyPhone, emergencyRelation
  } = req.body;

  if (!firstName || !role_id) {
    throw new AppError("First name and role are required.", 400);
  }

  const { User, StaffProfile, Role } = req.models;
  
  const selectedRole = await Role.findByPk(role_id);
  if (!selectedRole) {
    throw new AppError("The selected role does not exist.", 404);
  }
  if (selectedRole.name === 'Clinic Admin') {
    throw new AppError("Cannot assign Clinic Admin role to new staff members.", 403);
  }

  // If login is enabled, check email uniqueness and hash password
  let passwordHash = null;
  const resolvedLoginEmail = (loginEmail || email)?.toLowerCase().trim();

  if (canLogin) {
    if (!resolvedLoginEmail || !loginPassword) {
      throw new AppError("Email and password are required for staff login.", 400);
    }
    const existingUser = await User.findOne({ where: { email: resolvedLoginEmail } });
    if (existingUser) {
      throw new AppError("Email is already registered for another staff member.", 409);
    }
    passwordHash = await bcrypt.hash(loginPassword, 10);
  } else {
    // If no login allowed, generate a dummy password so User creation doesn't fail
    passwordHash = await bcrypt.hash(Math.random().toString(36).substring(7), 10);
  }

  // Use a transaction
  const sequelize = req.db;
  const transaction = await sequelize.transaction();

  try {
    if (!/^\d{10}$/.test(phone) && phone) {
      throw new AppError("Phone number must be exactly 10 digits.", 400);
    }

    if (canLogin && loginPassword.length < 6) {
      throw new AppError("Password must be at least 6 characters long.", 400);
    }

    const fullName = lastName ? `${firstName} ${lastName}`.trim() : firstName.trim();
    
    // Auto-generate employee code (e.g. EMP-0001)
    const latestStaff = await StaffProfile.findOne({
      order: [["id", "DESC"]],
      transaction
    });
    
    let nextCodeNum = 1;
    if (latestStaff && latestStaff.employee_code && latestStaff.employee_code.startsWith("EMP-")) {
      const parts = latestStaff.employee_code.split("-");
      if (parts.length === 2 && !isNaN(parts[1])) {
        nextCodeNum = parseInt(parts[1]) + 1;
      }
    }
    const empCode = `EMP-${String(nextCodeNum).padStart(4, "0")}`;
    
    // Create User record
    const newUser = await User.create({
      name: fullName,
      email: resolvedLoginEmail || `no-login-${Date.now()}@clinic.local`,
      password: passwordHash,
      role_id: selectedRole.id,
      role: "DOCTOR", // legacy fallback
      status: "ACTIVE",
      created_by: req.user?.id || null,
    }, { transaction });

    // Create Staff Profile
    await StaffProfile.create({
      user_id: newUser.id,
      employee_code: empCode,
      department,
      designation: selectedRole.name,
      qualification,
      specialization,
      registration_number: registrationNo,
      experience_years: experience ? parseInt(experience) : null,
      join_date: joinDate || null,
      shift,
      salary: salary ? parseFloat(salary) : null,
      salary_type: salaryType,
      dob: dob || null,
      gender,
      blood_group: bloodGroup,
      phone,
      alt_phone: altPhone,
      aadhaar,
      address,
      city,
      state,
      pincode,
      emergency_contact_name: emergencyContact,
      emergency_contact_phone: emergencyPhone,
      emergency_contact_relation: emergencyRelation,
    }, { transaction });

    await transaction.commit();

    const staffData = newUser.toJSON();
    delete staffData.password;

    return response.success(res, "Staff member created successfully.", staffData, 201);
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
};

exports.updateStaffStatus = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body; // e.g. "ACTIVE", "INACTIVE"
  const { User } = req.models;

  if (!["ACTIVE", "DISABLED", "BLOCKED", "DELETED"].includes(status)) {
    throw new AppError("Invalid status.", 400);
  }

  const user = await User.findByPk(id);
  if (!user) throw new AppError("Staff not found.", 404);

  // Don't let standard admins disable ROOT
  if (user.role === "ROOT") {
    throw new AppError("Cannot alter the root admin account from the clinic interface.", 403);
  }

  await user.update({ status, updated_by: req.user?.id || null });

  const staffData = user.toJSON();
  delete staffData.password;

  return response.success(res, "Staff status updated.", staffData);
};

exports.getStaffById = async (req, res) => {
  const { id } = req.params;
  const { User, StaffProfile, Role } = req.models;

  const staff = await User.findByPk(id, {
    attributes: { exclude: ["password"] },
    include: [
      { model: StaffProfile, as: "staff_profile" },
      { model: Role, as: "role_info" }
    ]
  });

  if (!staff) throw new AppError("Staff not found.", 404);

  return response.success(res, "Staff retrieved successfully.", staff);
};

exports.updateStaff = async (req, res) => {
  const { id } = req.params;
  const { 
    firstName, lastName, email, loginEmail, role_id, 
    department, qualification, specialization,
    registrationNo, experience, joinDate, shift, salary,
    salaryType, dob, gender, bloodGroup, phone, altPhone,
    aadhaar, address, city, state, pincode,
    emergencyContact, emergencyPhone, emergencyRelation
  } = req.body;

  const { User, StaffProfile, Role } = req.models;

  const user = await User.findByPk(id, {
    include: [
      { model: StaffProfile, as: "staff_profile" },
      { model: Role, as: "role_info" }
    ]
  });

  if (!user) throw new AppError("Staff not found.", 404);
  if (user.role === "ROOT" || user.role_info?.name === "Clinic Admin") {
    throw new AppError("Cannot alter the Clinic Admin account from the staff interface.", 403);
  }

  let selectedRole = null;
  if (role_id) {
    selectedRole = await Role.findByPk(role_id);
    if (!selectedRole) throw new AppError("Selected role does not exist.", 404);
    if (selectedRole.name === "Clinic Admin") {
      throw new AppError("Cannot assign Clinic Admin role to existing staff members.", 403);
    }
  }

  if (phone && !/^\d{10}$/.test(phone)) {
    throw new AppError("Phone number must be exactly 10 digits.", 400);
  }

  const sequelize = req.db;
  const transaction = await sequelize.transaction();

  try {
    const fullName = lastName ? `${firstName} ${lastName}`.trim() : firstName?.trim();
    
    // Check email uniqueness if email is changed
    const resolvedLoginEmail = (loginEmail || email)?.toLowerCase().trim();
    if (resolvedLoginEmail && resolvedLoginEmail !== user.email) {
      const existingUser = await User.findOne({ where: { email: resolvedLoginEmail }, transaction });
      if (existingUser) {
        throw new AppError("Email is already registered for another staff member.", 409);
      }
    }

    // Update User
    if (fullName) user.name = fullName;
    if (resolvedLoginEmail) user.email = resolvedLoginEmail;
    if (selectedRole) user.role_id = selectedRole.id;
    user.updated_by = req.user?.id || null;
    await user.save({ transaction });

    // Update Profile
    const profile = user.staff_profile;
    if (profile) {
      await profile.update({
        department,
        designation: selectedRole ? selectedRole.name : profile.designation,
        qualification,
        specialization,
        registration_number: registrationNo,
        experience_years: experience ? parseInt(experience) : null,
        join_date: joinDate || null,
        shift,
        salary: salary ? parseFloat(salary) : null,
        salary_type: salaryType,
        dob: dob || null,
        gender,
        blood_group: bloodGroup,
        phone,
        alt_phone: altPhone,
        aadhaar,
        address,
        city,
        state,
        pincode,
        emergency_contact_name: emergencyContact,
        emergency_contact_phone: emergencyPhone,
        emergency_contact_relation: emergencyRelation,
      }, { transaction });
    }

    await transaction.commit();

    const updatedUser = await User.findByPk(id, {
      attributes: { exclude: ["password"] },
      include: [{ model: StaffProfile, as: "staff_profile" }]
    });

    return response.success(res, "Staff member updated successfully.", updatedUser);
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
};

exports.deleteStaff = async (req, res) => {
  const { id } = req.params;
  const { User } = req.models;

  const user = await User.findByPk(id);
  if (!user) throw new AppError("Staff not found.", 404);
  if (user.role === "ROOT") {
    throw new AppError("Cannot delete root admin account.", 403);
  }

  // Soft delete logic
  await user.update({ status: "DELETED", updated_by: req.user?.id || null });
  await user.destroy(); // Triggers paranoid soft delete (sets deleted_at)

  return response.success(res, "Staff member deleted successfully.");
};

exports.resetStaffPassword = async (req, res) => {
  const { id } = req.params;
  const { newPassword } = req.body;
  const { User } = req.models;

  if (!newPassword || newPassword.length < 6) {
    throw new AppError("Password must be at least 6 characters long.", 400);
  }

  const user = await User.findByPk(id);
  if (!user) throw new AppError("Staff not found.", 404);

  if (user.role === "ROOT") {
    throw new AppError("Cannot alter the root admin account from the clinic interface.", 403);
  }

  const passwordHash = await bcrypt.hash(newPassword, 10);
  await user.update({ password: passwordHash, updated_by: req.user?.id || null });

  return response.success(res, "Staff password reset successfully.");
};

/**
 * Get currently authenticated user's profile
 */
exports.getMyProfile = async (req, res) => {
  const { User, StaffProfile, Role } = req.models;
  
  const user = await User.findByPk(req.user.id, {
    attributes: { exclude: ["password"] },
    include: [
      { model: StaffProfile, as: "staff_profile" },
      { model: Role, as: "role_info" }
    ]
  });

  if (!user) {
    throw new AppError("Profile not found.", 404);
  }

  return response.success(res, "Profile retrieved successfully.", user);
};

/**
 * Update currently authenticated user's personal details
 */
exports.updateMyProfile = async (req, res) => {
  const { name, phone, email, emergencyContactName, emergencyContactPhone, emergencyContactRelation } = req.body;
  const { User, StaffProfile } = req.models;
  const sequelize = req.db;

  if (phone && !/^\d{10}$/.test(phone)) {
    throw new AppError("Phone number must be exactly 10 digits.", 400);
  }

  const transaction = await sequelize.transaction();

  try {
    const user = await User.findByPk(req.user.id, { transaction });
    if (!user) throw new AppError("Profile not found.", 404);

    // Update Email (must be unique)
    const resolvedEmail = email?.toLowerCase().trim();
    if (resolvedEmail && resolvedEmail !== user.email) {
      const existing = await User.findOne({ where: { email: resolvedEmail }, transaction });
      if (existing) {
        throw new AppError("Email is already in use by another account.", 409);
      }
      user.email = resolvedEmail;
    }

    // Update Name
    if (name) user.name = name.trim();
    
    await user.save({ transaction });

    // Update Staff Profile (Phone, Emergency Contact)
    let profile = await StaffProfile.findOne({ where: { user_id: user.id }, transaction });
    if (!profile) {
      profile = await StaffProfile.create({ user_id: user.id, employee_code: `EMP-0000` }, { transaction });
    }
    
    if (phone !== undefined) profile.phone = phone;
    if (emergencyContactName !== undefined) profile.emergency_contact_name = emergencyContactName;
    if (emergencyContactPhone !== undefined) profile.emergency_contact_phone = emergencyContactPhone;
    if (emergencyContactRelation !== undefined) profile.emergency_contact_relation = emergencyContactRelation;
    await profile.save({ transaction });

    await transaction.commit();

    return exports.getMyProfile(req, res);
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
};
