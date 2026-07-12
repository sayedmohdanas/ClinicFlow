const MasterService = require("../services/master.service");
const response = require("../utils/response");
const AppError = require("../utils/AppError");

exports.getAll = async (req, res) => {
  try {
    const { entity } = req.params;
    const masterService = new MasterService(req.models);
    const filters = {
      active: req.query.active,
      search: req.query.search
    };
    const data = await masterService.getAll(entity, filters);
    return response.success(res, `${entity} fetched successfully`, data);
  } catch (err) {
    if (err.message === "Invalid master entity") return response.error(res, err.message, 400);
    throw err;
  }
};

exports.create = async (req, res) => {
  try {
    const { entity } = req.params;
    const masterService = new MasterService(req.models);
    const data = await masterService.create(entity, req.body, req.user.id);
    return response.success(res, `${entity} created successfully`, data, 201);
  } catch (err) {
    if (err.name === 'SequelizeUniqueConstraintError') {
      return response.error(res, "Duplicate record found. Name/Code must be unique.", 400);
    }
    if (err.message === "Invalid master entity") return response.error(res, err.message, 400);
    throw err;
  }
};

exports.update = async (req, res) => {
  try {
    const { entity, id } = req.params;
    const masterService = new MasterService(req.models);
    const data = await masterService.update(entity, id, req.body, req.user.id);
    return response.success(res, `${entity} updated successfully`, data);
  } catch (err) {
    if (err.name === 'SequelizeUniqueConstraintError') {
      return response.error(res, "Duplicate record found. Name/Code must be unique.", 400);
    }
    if (err.message === "Invalid master entity") return response.error(res, err.message, 400);
    if (err.message === "Record not found") return response.error(res, err.message, 404);
    throw err;
  }
};

exports.updateStatus = async (req, res) => {
  try {
    const { entity, id } = req.params;
    const { active } = req.body;
    if (active === undefined) return response.error(res, "Active status is required", 400);
    
    const masterService = new MasterService(req.models);
    const data = await masterService.updateStatus(entity, id, active, req.user.id);
    return response.success(res, `${entity} status updated successfully`, data);
  } catch (err) {
    if (err.message === "Invalid master entity") return response.error(res, err.message, 400);
    if (err.message === "Record not found") return response.error(res, err.message, 404);
    throw err;
  }
};

exports.reorder = async (req, res) => {
  try {
    const { entity } = req.params;
    const { items } = req.body;
    if (!Array.isArray(items)) return response.error(res, "Items must be an array", 400);

    const masterService = new MasterService(req.models);
    await masterService.reorder(entity, items, req.user.id);
    return response.success(res, `${entity} reordered successfully`);
  } catch (err) {
    if (err.message === "Invalid master entity") return response.error(res, err.message, 400);
    throw err;
  }
};
