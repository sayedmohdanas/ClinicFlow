const response = require("../utils/response");
const AppError = require("../utils/appError");
const { Op } = require("sequelize");
const fs = require("fs");
const path = require("path");

exports.getDocuments = async (req, res) => {
  const { PatientDocument, Patient } = req.models;
  const { patient_id, document_type, startDate, endDate } = req.query;

  const whereClause = {};
  if (patient_id) whereClause.patient_id = patient_id;
  if (document_type) whereClause.document_type = document_type;

  if (startDate && endDate) {
    whereClause.document_date = { [Op.between]: [startDate, endDate] };
  } else if (startDate) {
    whereClause.document_date = { [Op.gte]: startDate };
  } else if (endDate) {
    whereClause.document_date = { [Op.lte]: endDate };
  }

  const documents = await PatientDocument.findAll({
    where: whereClause,
    include: [
      { model: Patient, as: "patient", attributes: ["id", "name", "phone"] },
    ],
    order: [["created_at", "DESC"]]
  });

  return response.success(res, "Documents fetched successfully", documents);
};

exports.uploadDocument = async (req, res) => {
  if (!req.file) throw new AppError("No file uploaded", 400);

  const { PatientDocument } = req.models;
  const { patient_id, document_name, document_type, document_date, notes } = req.body;

  if (!patient_id || !document_name || !document_type) {
    // Clean up uploaded file if validation fails
    fs.unlinkSync(req.file.path);
    throw new AppError("patient_id, document_name, and document_type are required", 400);
  }

  const fileUrl = `/uploads/patient-documents/${req.file.filename}`;

  const doc = await PatientDocument.create({
    patient_id,
    uploaded_by: req.user.id,
    document_name,
    document_type,
    document_date: document_date || new Date().toISOString().split('T')[0],
    notes,
    file_name: req.file.originalname,
    file_url: fileUrl,
    mime_type: req.file.mimetype,
    file_size: req.file.size
  });

  return response.success(res, "Document uploaded successfully", doc, 201);
};

exports.deleteDocument = async (req, res) => {
  const { id } = req.params;
  const { PatientDocument } = req.models;

  const doc = await PatientDocument.findByPk(id);
  if (!doc) throw new AppError("Document not found", 404);

  // Delete physical file
  const filePath = path.join(__dirname, "..", doc.file_url);
  if (fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
  }

  await doc.destroy();

  return response.success(res, "Document deleted successfully", null);
};
