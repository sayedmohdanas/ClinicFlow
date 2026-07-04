const AppError = require("../utils/appError");
const response = require("../utils/response");

/**
 * Controller to manage medicine inventory inside a clinic
 */

/**
 * Get all medicines in stock
 */
exports.getMedicines = async (req, res) => {
  const Medicine = req.models.Medicine;
  const medicines = await Medicine.findAll({
    order: [["name", "ASC"]]
  });

  return response.success(res, "Medicines retrieved successfully.", medicines);
};

/**
 * Register a new medicine in stock
 */
exports.createMedicine = async (req, res) => {
  const { name, dosage, price, stock, category } = req.body;

  if (!name || price === undefined) {
    throw new AppError("Medicine name and price are required.", 400);
  }

  const Medicine = req.models.Medicine;
  const newMedicine = await Medicine.create({
    name,
    dosage,
    price,
    stock: stock || 0,
    category
  });

  return response.success(res, "Medicine registered in inventory successfully.", newMedicine, 201);
};

/**
 * Update stock, price, or dosage of a medicine
 */
exports.updateMedicine = async (req, res) => {
  const { id } = req.params;
  const Medicine = req.models.Medicine;

  const medicine = await Medicine.findByPk(id);
  if (!medicine) {
    throw new AppError(`Medicine with ID ${id} not found.`, 404);
  }

  await medicine.update(req.body);

  return response.success(res, "Medicine inventory updated successfully.", medicine);
};
