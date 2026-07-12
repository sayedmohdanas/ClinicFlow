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

/**
 * Checks if a specific module is enabled for the clinic.
 * @param {object} clinic - The clinic object containing allowed_modules
 * @param {string} moduleId - The module ID to check
 * @returns {boolean} True if module is enabled, otherwise false
 */
export const hasModule = (clinic, moduleId) => {
  if (!clinic) return false;
  
  const allowedModules = clinic.allowed_modules || DEFAULT_MODULES;
  const target = allowedModules.find((m) => m.id === moduleId);
  
  return target ? target.enabled === true : false;
};
