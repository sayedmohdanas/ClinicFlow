const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const AppError = require("../utils/appError");
const response = require("../utils/response");

/**
 * Controller to handle Authentication for a specific clinic tenant
 */

/**
 * Log in a clinic staff member (Doctor, Receptionist, Pharmacist)
 */
exports.login = async (req, res) => {
  const { email, password } = req.body;

  // 1. Basic validation
  if (!email || !password) {
    throw new AppError("Email and password are required.", 400);
  }

  // 2. Query the dynamically resolved User model for this clinic
  const User = req.models.User;
  const Role = req.models.Role;
  const user = await User.findOne({
    where: { email: email.toLowerCase().trim() },
    include: [{ model: Role, as: 'role_info' }]
  });

  console.log("LOGIN ATTEMPT: ", email, password);
  console.log("USER FOUND: ", user ? { id: user.id, status: user.status, email: user.email } : null);

  // 3. Verify user exists and status is active
  if (!user || !user.status) {
    throw new AppError("Invalid email or password.", 401);
  }

  // Auto-migrate ROOT user to Clinic Admin role if role_id is missing
  if (user.role === 'ROOT' && !user.role_id) {
    const adminRole = await Role.findOne({ where: { name: 'Clinic Admin' } });
    if (adminRole) {
      user.role_id = adminRole.id;
      await user.save();
      user.role_info = adminRole; // Attach it manually for this session
    }
  }

  // 4. Compare passwords using bcrypt
  const passwordMatch = await bcrypt.compare(password, user.password);
  if (!passwordMatch) {
    throw new AppError("Invalid email or password.", 401);
  }

  // 5. Generate a session token
  // Lightweight token: dev_token:<userId>:<clinicCode>:<dbName>:<roleId>
  const token = `dev_token:${user.id}:${req.clinic.clinic_code}:${req.clinic.connection.database_name}:${user.role_id || ''}`;

  // 6. Return token and user details to frontend
  return response.success(res, "Logged in successfully.", {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role_id: user.role_id,
      role_name: user.role_info?.name || user.role,
      permissions: user.role_info?.permissions || {},
      clinicCode: req.clinic.clinic_code,
      lab_workflow: req.models.ClinicBillingSettings ? (await req.models.ClinicBillingSettings.findOne())?.lab_workflow : 'INTERNAL'
    }
  });
};

/**
 * Handle password recovery for a clinic staff user
 */
exports.forgotPassword = async (req, res) => {
  const { email } = req.body;

  if (!email) {
    throw new AppError("Email address is required.", 400);
  }

  // 1. Resolve User in the dynamically mapped clinic db
  const User = req.models.User;
  const user = await User.findOne({
    where: { email: email.toLowerCase().trim() }
  });

  if (!user) {
    throw new AppError("No account found with this email address.", 404);
  }

  // 2. Generate temporary password
  const tempPass = `CF-${Math.random().toString(36).substring(2, 8).toUpperCase()}!`;

  // 3. Hash and save the password in the database
  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash(tempPass, salt);
  
  user.password = passwordHash;
  await user.save();

  // 4. Configure Nodemailer transport
  const nodemailer = require("nodemailer");
  const senderEmail = process.env.SMTP_USER || "sayedmohdanas0@gmail.com";
  
  let transporter;
  let isMock = false;

  try {
    if (process.env.SMTP_USER && process.env.SMTP_PASS) {
      transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST || "smtp.gmail.com",
        port: parseInt(process.env.SMTP_PORT || "587", 10),
        secure: process.env.SMTP_SECURE === "true",
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        },
      });
    } else {
      isMock = true;
      // Dev fallback mock SMTP account
      const testAccount = await nodemailer.createTestAccount();
      transporter = nodemailer.createTransport({
        host: "smtp.ethereal.email",
        port: 587,
        secure: false,
        auth: {
          user: testAccount.user,
          pass: testAccount.pass,
        },
      });
    }

    // 5. Send password recovery email
    const mailOptions = {
      from: `"ClinicFlow Support" <${senderEmail}>`,
      to: user.email,
      subject: `ClinicFlow Password Recovery - ${req.clinic.name}`,
      text: `Hello ${user.name},\n\nYour password has been reset. Use this temporary password to log in:\n${tempPass}\n\nWe recommend changing this password immediately after logging in.`,
      html: `
        <div style="font-family: sans-serif; padding: 24px; color: #333;">
          <h2 style="color: #6366f1;">ClinicFlow Password Recovery</h2>
          <p>Hello <strong>${user.name}</strong>,</p>
          <p>Your password has been reset. Use this temporary password to log in:</p>
          <div style="background: #f3f4f6; padding: 12px 18px; border-radius: 8px; font-family: monospace; font-size: 18px; margin: 16px 0; color: #1f2937; display: inline-block; font-weight: bold;">
            ${tempPass}
          </div>
          <p>We recommend changing this password immediately after logging in.</p>
          <hr style="border: 0; border-top: 1px solid #e5e7eb; margin: 24px 0;" />
          <small style="color: #6b7280;">Sender Address: ${senderEmail}</small>
        </div>
      `
    };

    const info = await transporter.sendMail(mailOptions);
    console.log(`[SMTP] Recovery email successfully sent: ${info.messageId}`);
    if (isMock) {
      console.log(`[SMTP fallback URL]: ${nodemailer.getTestMessageUrl(info)}`);
    }

    return response.success(res, "Password reset successfully. A temporary password has been sent to your email address.", {
      emailSent: true,
      sender: senderEmail,
      mockUrl: isMock ? nodemailer.getTestMessageUrl(info) : null
    });

  } catch (error) {
    console.error("[SMTP ERROR] Failed to send password reset email:", error);
    // Developer safety recovery helper: Return the temporary password in local debug response if SMTP credentials fail
    return response.success(res, "Password reset in database. (SMTP Error occurred, temp password printed below).", {
      emailSent: false,
      tempPass, // exposed for easy dev copy paste
      error: error.message
    });
  }
};

/**
 * Handle password change for an authenticated user
 */
exports.changePassword = async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  if (!currentPassword || !newPassword) {
    throw new AppError("Current password and new password are required.", 400);
  }

  if (newPassword.length < 6) {
    throw new AppError("New password must be at least 6 characters long.", 400);
  }

  const User = req.models.User;
  const user = await User.findByPk(req.user.id);

  if (!user) {
    throw new AppError("User not found.", 404);
  }

  const isMatch = await bcrypt.compare(currentPassword, user.password);
  if (!isMatch) {
    throw new AppError("Incorrect current password.", 401);
  }

  const isSamePassword = await bcrypt.compare(newPassword, user.password);
  if (isSamePassword) {
    throw new AppError("New password cannot be the same as the current password.", 400);
  }

  const salt = await bcrypt.genSalt(10);
  const newPasswordHash = await bcrypt.hash(newPassword, salt);

  user.password = newPasswordHash;
  await user.save();

  return response.success(res, "Password changed successfully.");
};
