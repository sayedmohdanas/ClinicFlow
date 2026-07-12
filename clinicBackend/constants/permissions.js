const MODULE_PERMISSIONS = {
  patients: ['view', 'create', 'update', 'delete'],
  appointments: ['view', 'create', 'update', 'delete'],
  medical: ['view', 'create', 'update', 'delete', 'upload_report'],
  inventory: ['view', 'create', 'update', 'delete'],
  billing: ['view', 'create', 'update', 'delete'],
  staff: ['view', 'create', 'update', 'delete'],
  roles: ['view', 'create', 'update', 'delete'],
  reports: ['view'],
  queue: ['view', 'add', 'call', 'update'],
  settings: ['view', 'update'],
  lab: ['view', 'create', 'update', 'delete', 'upload_report'],
  master: ['view', 'create', 'update', 'delete']
};

module.exports = {
  MODULE_PERMISSIONS
};
