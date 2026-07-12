import React, { useEffect } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import Sidebar from '../molecules/Sidebar';
import { Bell, Search, Hospital } from 'lucide-react';
import { useSelector, useDispatch } from 'react-redux';
import { useLazyVerifyClinicQuery } from '../../features/auth/authApi';
import { setCredentials } from '../../features/auth/authSlice';

const MODULES = {
  PATIENTS: "patients",
  MEDICAL: "medical",
  APPOINTMENTS: "appointments",
  BILLING: "billing",
  PHARMACY: "pharmacy",
  LABORATORY: "laboratory",
  STAFF: "staff",
  ROLES: "roles",
  REPORTS: "reports",
  SETTINGS: "settings"
};

const hasModule = (clinic, moduleId) => {
  if (!clinic) return false;
  const allowedModules = clinic.allowed_modules || [];
  const target = allowedModules.find((m) => m.id === moduleId);
  return target ? target.enabled === true : false;
};

export const DashboardLayout = () => {
  const { clinic, user, token, permissions } = useSelector((state) => state.auth);
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [verifyClinic] = useLazyVerifyClinicQuery();

  useEffect(() => {
    if (clinic && clinic.clinic_code && clinic.clinic_code !== 'root' && user) {
      // Bypasses cached RTK query and fetches fresh Allowed Modules configuration from master DB
      verifyClinic(clinic.clinic_code, false)
        .unwrap()
        .then((updatedClinic) => {
          // Update Redux state and LocalStorage sync
          dispatch(setCredentials({
            token,
            user,
            permissions, // preserve existing JSONB permissions
            clinic: updatedClinic
          }));
        })
        .catch((err) => {
          console.error("[DashboardLayout Sync Error]:", err);
        });
    }
  }, [verifyClinic, clinic?.clinic_code]);

  // Enforce boundary at the layout level
  const location = useLocation();
  const isSuperAdmin = permissions?.superadmin?.includes('all');
  
  useEffect(() => {
    if (isSuperAdmin && location.pathname.startsWith('/app')) {
      navigate('/superadmin/dashboard', { replace: true });
    } else if (!isSuperAdmin && location.pathname.startsWith('/superadmin')) {
      navigate('/app/dashboard', { replace: true });
    }
  }, [isSuperAdmin, location.pathname, navigate]);

  return (
    <div className="app-container">
      {/* Sidebar Navigation Panel */}
      <Sidebar />

      {/* Main App Workspace */}
      <div className="main-content">
        <header className="top-bar glass">
          <div className="search-main">
            <Search size={16} style={{ color: 'var(--text-secondary)' }} />
            <input type="text" placeholder="Global search (Cmd + K)..." disabled />
          </div>

          <div className="header-actions">
            {clinic && (
              <div className="clinic-indicator" style={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: '8px', 
                padding: '6px 12px', 
                background: 'var(--primary-glow)', 
                borderRadius: '20px', 
                color: 'var(--primary)', 
                fontSize: '13px', 
                fontWeight: 600 
              }}>
                <Hospital size={16} />
                <span>{clinic.name}</span>
              </div>
            )}
            
            <button className="icon-btn" title="Notifications">
              <Bell size={18} />
            </button>
          </div>
        </header>

        {/* Content Outlet scroll zone */}
        <main className="content-scroll">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
