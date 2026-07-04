import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useSelector } from 'react-redux';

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
  const { permissions, user } = useSelector((state) => state.auth);

  // Only the platform super admin bypasses all permission checks
  const isGlobalAdmin = permissions.includes('superadmin.all');

  const hasPermission = isGlobalAdmin || (
    Array.isArray(requiredPermission)
      ? requiredPermission.every((p) => permissions.includes(p))
      : permissions.includes(requiredPermission)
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

