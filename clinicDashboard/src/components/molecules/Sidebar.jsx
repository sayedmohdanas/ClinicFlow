import React, { useState } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../../features/auth/authSlice';
import { MODULES } from '../../constants/modules';
import { hasModule } from '../../utils/moduleHelper';
import {
  LayoutDashboard,
  Users,
  UserPlus,
  ClipboardList,
  Pill,
  Stethoscope,
  FlaskConical,
  ShieldCheck,
  Settings,
  LogOut,
  ChevronDown,
  ChevronRight,
  FileText,
  BarChart2,
  CalendarClock,
  CalendarCheck,
  Syringe,
  UserCog,
  Lock,
  KeyRound,
  History,
  Heart,
  Hospital,
  BedDouble,
  Receipt,
  Wallet,
  Package,
  AlertCircle,
  PlusCircle,
  UserCheck,
  ListChecks,
  Database,
} from 'lucide-react';

// ─── Sidebar Menu Definition ────────────────────────────────────────────────
const CLINIC_MENU = [
  {
    label: 'Dashboard',
    icon: LayoutDashboard,
    path: '/app/dashboard',
    scope: 'app',
  },
  {
    label: 'Appointments',
    icon: CalendarCheck,
    scope: 'app',
    permission: 'appointments.view',
    moduleId: MODULES.APPOINTMENTS,
    children: [
      { path: '/app/appointments', label: 'Today\'s Appointments', icon: CalendarClock },
      { path: '/app/appointments/book', label: 'Book Appointment', icon: PlusCircle },
      { path: '/app/appointments/pending', label: 'Pending Requests', icon: ListChecks },
    ],
  },
  {
    label: 'Patients',
    icon: Users,
    scope: 'app',
    permission: 'patients.view',
    moduleId: MODULES.PATIENTS,
    children: [
      { path: '/app/patients', label: 'Patient List', icon: ClipboardList },
      { path: '/app/patients/queue', label: 'OPD Queue', icon: CalendarClock },
      { path: '/app/patients/history', label: 'Visit History', icon: History },
    ],
  },
  {
    label: 'Medical',
    icon: Stethoscope,
    scope: 'app',
    permission: 'medical.view',
    moduleId: MODULES.MEDICAL,
    children: [
      { path: '/app/medical/consultations', label: 'Consultation History', icon: FileText },
      { path: '/app/medical/diagnoses', label: 'Diagnoses', icon: Heart },
      { path: '/app/medical/labs', label: 'Lab Reports', icon: BarChart2 },
    ],
  },
  {
    label: 'Pharmacy',
    icon: Pill,
    scope: 'app',
    permission: 'inventory.view',
    moduleId: MODULES.PHARMACY,
    children: [
      { path: '/app/pharmacy', label: 'Medicine Stock', icon: Package },
      { path: '/app/pharmacy/dispense', label: 'Pending Prescriptions', icon: FileText },
      { path: '/app/pharmacy/expiry', label: 'Expiry Alerts', icon: AlertCircle },
    ],
  },
  {
    label: 'Laboratory',
    icon: FlaskConical,
    scope: 'app',
    permission: 'lab.view',
    moduleId: MODULES.LABORATORY,
    children: [
      { path: '/app/lab/tests', label: 'Lab Requests', icon: FlaskConical },
      { path: '/app/lab/collection', label: 'Sample Collection', icon: Syringe },
      { path: '/app/lab/processing', label: 'Processing', icon: AlertCircle },
      { path: '/app/lab/reports', label: 'Reports', icon: FileText },
      { path: '/app/lab/billing', label: 'Lab Billing', icon: Receipt },
      { path: '/app/master/lab-tests', label: 'Add/Manage Lab Tests', icon: Database },
    ],
  },
  {
    label: 'Billing',
    icon: Receipt,
    scope: 'app',
    permission: 'billing.view',
    moduleId: MODULES.BILLING,
    children: [
      { path: '/app/billing/invoices', label: 'Invoices', icon: Receipt },
      { path: '/app/billing/payments', label: 'Payments', icon: Wallet },
    ],
  },
  {
    label: 'Staff',
    icon: UserCog,
    scope: 'app',
    permission: 'staff.view',
    moduleId: MODULES.STAFF,
    children: [
      { path: '/app/staff', label: 'Staff List', icon: Users },
      { path: '/app/staff/add', label: 'Add Staff', icon: UserPlus },
      { path: '/app/staff/attendance', label: 'Attendance', icon: CalendarClock },
    ],
  },
  {
    label: 'Roles & Permissions',
    icon: ShieldCheck,
    path: '/app/roles',
    scope: 'app',
    permission: 'roles.view',
    moduleId: MODULES.ROLES,
  },
  {
    label: 'Reports',
    icon: BarChart2,
    path: '/app/reports',
    scope: 'app',
    permission: 'reports.view',
    moduleId: MODULES.REPORTS,
  },

  {
    label: 'Settings',
    icon: Settings,
    scope: 'app',
    permission: 'settings.view',
    moduleId: MODULES.SETTINGS,
    children: [
      { path: '/app/settings/clinic', label: 'Clinic Profile', icon: Hospital },
      { path: '/app/settings/password', label: 'Change Password', icon: KeyRound },
      { path: '/app/master/consultation-services', label: 'Consultation Services', icon: FileText },
      { path: '/app/master/procedures', label: 'Procedures', icon: Stethoscope },
    ],
  },
];

const SUPERADMIN_MENU = [
  {
    label: 'Clinic Registry',
    icon: Settings,
    scope: 'superadmin',
    children: [
      { path: '/superadmin/dashboard?tab=list', label: 'Clinics List', icon: ClipboardList },
      { path: '/superadmin/dashboard?tab=register', label: 'Add Clinic', icon: PlusCircle },
    ],
  },
];

// ─── Collapsible Section Component (Accordion) ────────────────────────────
const SidebarSection = ({ item, permissions, isSuperAdmin, openSection, setOpenSection, user }) => {
  const location = useLocation();
  const isAnyChildActive = item.children?.some((c) => {
    if (c.path.includes('?')) {
      const [pathPart, queryPart] = c.path.split('?');
      return location.pathname === pathPart && location.search === `?${queryPart}`;
    }
    return location.pathname.startsWith(c.path);
  });
  const open = openSection === item.label;

  const clinic = useSelector((state) => state.auth.clinic);
  const checkPerm = (permString) => {
    if (user?.role === 'Clinic Admin' || user?.role === 'ROOT') return true;
    if (!permString) return true;
    const [mod, action] = permString.split('.');
    if (!permissions || !permissions[mod]) return false;
    return permissions[mod].includes(action);
  };
  let hasAccess = !item.permission || isSuperAdmin || (
    checkPerm(item.permission) && (!item.moduleId || hasModule(clinic, item.moduleId))
  );

  if (!hasAccess) return null;

  const toggle = () => setOpenSection(open ? null : item.label);

  return (
    <div className="sidebar-section">
      <button
        onClick={toggle}
        className={`nav-group-btn ${isAnyChildActive ? 'active-group' : ''}`}
      >
        <item.icon size={18} />
        <span>{item.label}</span>
        {open ? <ChevronDown size={14} style={{ marginLeft: 'auto' }} /> : <ChevronRight size={14} style={{ marginLeft: 'auto' }} />}
      </button>
      {open && (
        <div className="nav-children">
          {item.children.map((child) => {
            const hasQuery = child.path.includes('?');
            let isItemActive = false;
            if (hasQuery) {
              const [pathPart, queryPart] = child.path.split('?');
              isItemActive = location.pathname === pathPart && location.search === `?${queryPart}`;
            }
            return (
              <NavLink
                key={child.path}
                to={child.path}
                end
                className={({ isActive }) => `nav-child-item ${hasQuery ? (isItemActive ? 'active' : '') : (isActive ? 'active' : '')}`}
              >
                <child.icon size={14} />
                <span>{child.label}</span>
              </NavLink>
            );
          })}
        </div>
      )}
    </div>
  );
};

// ─── Main Sidebar ───────────────────────────────────────────────────────────
export const Sidebar = () => {
  const { user, permissions, clinic } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const isSuperAdmin = permissions?.superadmin?.includes('all');
  const activeMenu = isSuperAdmin ? SUPERADMIN_MENU : CLINIC_MENU;

  const checkPerm = (permString) => {
    if (user?.role === 'Clinic Admin' || user?.role === 'ROOT') return true;
    if (!permString) return true;
    const [mod, action] = permString.split('.');
    if (!permissions || !permissions[mod]) return false;
    return permissions[mod].includes(action);
  };

  // Accordion: track which section label is open
  const getDefaultOpen = () => {
    const active = activeMenu.find((item) =>
      item.children?.some((c) => {
        if (c.path.includes('?')) {
          const [pathPart, queryPart] = c.path.split('?');
          return location.pathname === pathPart && location.search === `?${queryPart}`;
        }
        return location.pathname.startsWith(c.path);
      })
    );
    return active?.label || null;
  };
  const [openSection, setOpenSection] = useState(getDefaultOpen);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  return (
    <div className="sidebar glass">
      {/* Logo */}
      <div className="logo-container">
        <div className="logo-icon">C</div>
        <span className="logo-text">
          Clinic<span>Flow</span>
        </span>
      </div>

      {/* Navigation */}
      <nav className="sidebar-nav" style={{ flex: 1, overflowY: 'auto', paddingBottom: '8px' }}>
        {activeMenu.map((item) => {
          if (item.children) {
            return (
              <SidebarSection
                key={item.label}
                item={item}
                permissions={permissions}
                isSuperAdmin={isSuperAdmin}
                openSection={openSection}
                setOpenSection={setOpenSection}
                user={user}
              />
            );
          }
          let hasAccess = !item.permission || isSuperAdmin || (
            checkPerm(item.permission) && (!item.moduleId || hasModule(clinic, item.moduleId))
          );

          if (!hasAccess) return null;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            >
              <item.icon size={20} />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* User Profile Footer */}
      <div className="sidebar-footer">
        {user && (
          <div className="profile-mini" style={{ display: 'flex', alignItems: 'center', width: '100%', gap: '10px' }}>
            <NavLink to={isSuperAdmin ? '/superadmin/dashboard' : '/app/profile'} style={{ display: 'flex', alignItems: 'center', flex: 1, gap: '10px', textDecoration: 'none', color: 'inherit', overflow: 'hidden' }}>
              <div className="patient-avatar" style={{ width: '36px', height: '36px', fontSize: '14px', flexShrink: 0 }}>
                {user.name ? user.name[0].toUpperCase() : 'U'}
              </div>
              <div className="profile-info" style={{ overflow: 'hidden', flex: 1 }}>
                <p className="name" style={{ margin: 0, fontSize: '13px', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {user.name}
                </p>
                <p className="role-tag" style={{ margin: 0, fontSize: '11px', color: 'var(--text-secondary)' }}>
                  {user.role}
                </p>
              </div>
            </NavLink>
            <button onClick={handleLogout} className="logout-btn" title="Sign Out">
              <LogOut size={16} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Sidebar;
