const multer = require("multer");
const path = require("path");
const fs = require("fs");
const { v4: uuidv4 } = require("uuid");

// Define local upload directory
const UPLOAD_DIR = path.join(__dirname, "../uploads/patient-documents");

// Ensure directory exists
if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

/**
 * Storage configuration for Multer (Local Storage).
 * Designed to be swapped with AWS S3 or Cloudinary in the future.
 */
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, UPLOAD_DIR);
  },
  filename: function (req, file, cb) {
    // Generate unique filename to prevent collisions
    const uniqueSuffix = uuidv4() + path.extname(file.originalname);
    cb(null, `doc_${Date.now()}_${uniqueSuffix}`);
  }
});

/**
 * File filter to only allow specific document types
 */
const fileFilter = (req, file, cb) => {
  const allowedMimeTypes = [
    "application/pdf", 
    "image/jpeg", 
    "image/jpg", 
    "image/png"
  ];
  
  if (allowedMimeTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error("Invalid file type. Only PDF, JPG, and PNG are allowed."), false);
  }
};

/**
 * Multer upload middleware instance
 */
const upload = multer({ 
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10 MB limit
  }
});

module.exports = {
  upload,
  UPLOAD_DIR
};
