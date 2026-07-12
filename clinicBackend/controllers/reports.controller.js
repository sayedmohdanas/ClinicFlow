const reportsService = require("../services/reports.service");
const response = require("../utils/response");

/**
 * GET /reports/dashboard
 * Fetch aggregated dashboard data for reports
 */
exports.getDashboardData = async (req, res) => {
  const { startDate, endDate } = req.query;
  
  // Pass req.models to the service so it queries the tenant database
  const data = await reportsService.getDashboardData(req.models, startDate, endDate);

  return response.success(res, "Dashboard data fetched successfully.", data);
};
