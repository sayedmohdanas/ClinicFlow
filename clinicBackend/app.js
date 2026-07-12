const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
require("express-async-errors"); // Automatic async try-catch wrapper

const superAdminRoutes = require("./routes/superAdmin.routes");
const authRoutes = require("./routes/auth.routes");
const clinicRoutes = require("./routes/clinic.routes");

const globalErrorHandler = require("./middlewares/error.middleware");
const AppError = require("./utils/appError");

const app = express();

const path = require("path");

// 1. Global Security & Utility Middlewares
app.use(helmet({
  crossOriginResourcePolicy: false, // Allow serving static images across origins
})); 
app.use(cors()); // Enable Cross-Origin Resource Sharing
app.use(express.json()); // Parse JSON request bodies
app.use(morgan("dev")); // Log incoming requests to the console
app.use("/uploads", express.static(path.join(__dirname, "uploads"))); // Serve uploaded files

// 2. Base Health Check
app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "ClinicFlow SaaS Backend is running smoothly.",
    timestamp: new Date()
  });
});

// 3. API Route Registrations
app.use("/api/v1/superadmin", superAdminRoutes); // Root actions (e.g. create clinic DB)
app.use("/api/v1/auth", authRoutes); // Auth actions (e.g. login)
app.use("/api/v1/clinic", clinicRoutes); // Clinic actions (e.g. patient queue)

// 4. Handle Unregistered Routes (404)
app.all("*", (req, res, next) => {
  next(new AppError(`Can't find ${req.originalUrl} on this server.`, 404));
});

// 5. Global Error Handling Middleware (must be registered last)
app.use(globalErrorHandler);

module.exports = app;
