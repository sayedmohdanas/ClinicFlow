const AppError = require("../utils/appError");
const response = require("../utils/response");
const { MODULE_PERMISSIONS } = require("../constants/permissions");

/**
 * Controller to handle Role management
 */

// Get all roles
exports.getRoles = async (req, res) => {
  const Role = req.models.Role;
  const roles = await Role.findAll({ order: [['id', 'ASC']] });
  return response.success(res, "Roles fetched successfully.", roles);
};

// Create a custom role
exports.createRole = async (req, res) => {
  const { name, description, permissions } = req.body;
  const Role = req.models.Role;

  if (!name) {
    throw new AppError("Role name is required.", 400);
  }

  // Prevent duplicate names
  const existing = await Role.findOne({ where: { name: name.trim() } });
  if (existing) {
    throw new AppError(`A role with the name "${name}" already exists.`, 400);
  }

  const newRole = await Role.create({
    name: name.trim(),
    description,
    permissions: permissions || {},
    is_system: false,
    created_by: req.user.id
  });

  return response.success(res, "Role created successfully.", newRole, 201);
};

// Update a role
exports.updateRole = async (req, res) => {
  const { id } = req.params;
  const { name, description, permissions } = req.body;
  const Role = req.models.Role;

  const role = await Role.findByPk(id);
  if (!role) {
    throw new AppError("Role not found.", 404);
  }

  // Immutable system role check
  if (role.name === "Clinic Admin") {
    throw new AppError("The Clinic Admin role cannot be modified.", 403);
  }

  if (name && name.trim() !== role.name) {
    const existing = await Role.findOne({ where: { name: name.trim() } });
    if (existing) {
      throw new AppError(`A role with the name "${name}" already exists.`, 400);
    }
    role.name = name.trim();
  }

  if (description !== undefined) role.description = description;
  if (permissions) role.permissions = permissions;

  await role.save();

  return response.success(res, "Role updated successfully.", role);
};

// Delete a custom role
exports.deleteRole = async (req, res) => {
  const { id } = req.params;
  const Role = req.models.Role;
  const User = req.models.User;

  const role = await Role.findByPk(id);
  if (!role) {
    throw new AppError("Role not found.", 404);
  }

  if (role.is_system) {
    throw new AppError("System roles cannot be deleted.", 403);
  }

  // Check if assigned to any users
  const assignedUsersCount = await User.count({ where: { role_id: id } });
  if (assignedUsersCount > 0) {
    throw new AppError(`Cannot delete this role because it is assigned to ${assignedUsersCount} staff members.`, 409);
  }

  await role.destroy();

  return response.success(res, "Role deleted successfully.");
};

// Get modules structure for frontend
exports.getModules = async (req, res) => {
  return response.success(res, "Modules fetched successfully.", MODULE_PERMISSIONS);
};
