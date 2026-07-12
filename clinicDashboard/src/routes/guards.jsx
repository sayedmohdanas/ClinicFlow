import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { MODULES } from '../constants/modules';
import { hasModule } from '../utils/moduleHelper';

/**
 * Route guard for authenticated users
 */
export const PrivateRoute = () => {
  const token = useSelector((state) => state.auth.token);
  return token ? <Outlet /> : <Navigate to="/login" replace />;
};

/**
 * View-level permission guard.
 * Super admins and clinic ROOT/ADMIN roles bypass all permission checks.
 */
export const PermissionGuard = ({ requiredPermission, children }) => {
  const { permissions, user, clinic } = useSelector((state) => state.auth);

  // Only the platform super admin bypasses all permission checks
  const isGlobalAdmin = permissions?.superadmin?.includes('all');

  // Verify module enablement. Redirect to Dashboard if corresponding module is disabled.
  if (!isGlobalAdmin) {
    const permToCheck = Array.isArray(requiredPermission) ? requiredPermission[0] : requiredPermission;
    let requiredModule = null;
    
    // Core modules always enabled
    const alwaysEnabled = ['staff', 'roles', 'settings', 'reports'];
    const modName = permToCheck.split('.')[0];
    
    if (modName === 'patients' || modName === 'queue') requiredModule = MODULES.PATIENTS;
    else if (modName === 'medical') requiredModule = MODULES.MEDICAL;
    else if (modName === 'inventory') requiredModule = MODULES.PHARMACY;
    else if (modName === 'lab') requiredModule = MODULES.LABORATORY;
    else if (modName === 'billing') requiredModule = MODULES.BILLING;
    else if (modName === 'appointments') requiredModule = MODULES.APPOINTMENTS;
    
    // Check dynamic modules
    if (requiredModule && !hasModule(clinic, requiredModule)) {
      return <Navigate to="/app/dashboard" replace />;
    }
  }

  // Enforce rigid boundary between Super Admin and Clinic domains
  if (isGlobalAdmin && requiredPermission !== 'superadmin.all') {
    return <Navigate to="/superadmin/dashboard" replace />;
  }
  
  if (!isGlobalAdmin && requiredPermission === 'superadmin.all') {
    return <Navigate to="/app/dashboard" replace />;
  }

  const checkPerm = (permString) => {
    const [mod, action] = permString.split('.');
    if (!permissions || !permissions[mod]) return false;
    return permissions[mod].includes(action);
  };

  const hasPermission = user?.role_name === 'Clinic Admin' || user?.role === 'ROOT' || isGlobalAdmin || (
    Array.isArray(requiredPermission)
      ? requiredPermission.every(checkPerm)
      : checkPerm(requiredPermission)
  );

  if (!hasPermission) {
    return (
      <div className="glass-card" style={{ padding: '48px', textAlign: 'center', margin: '32px auto', maxWidth: '500px' }}>
        <h3 style={{ color: '#ef4444', marginBottom: '12px', fontSize: '20px', fontWeight: 700 }}>403 - Access Denied</h3>
        <p style={{ color: 'var(--text-secondary)', fontSize: '14px', lineHeight: 1.6 }}>
          You do not have the required permissions to view this resource.
          Please contact your clinic administrator.
        </p>
      </div>
    );
  }

  return children ? children : <Outlet />;
};

