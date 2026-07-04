import React, { useState } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../../features/auth/authSlice';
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
    label: 'Patients',
    icon: Users,
    scope: 'app',
    permission: 'patients.view',
    children: [
      { path: '/app/patients', label: 'Patient List', icon: ClipboardList },
      { path: '/app/patients/add', label: 'Add New Patient', icon: UserPlus },
      { path: '/app/patients/queue', label: 'OPD Queue', icon: CalendarClock },
      { path: '/app/patients/history', label: 'Visit History', icon: History },
    ],
  },
  {
    label: 'Medical',
    icon: Stethoscope,
    scope: 'app',
    permission: 'medical.view',
    children: [
      { path: '/app/medical/prescriptions', label: 'Prescriptions', icon: FileText },
      { path: '/app/medical/diagnoses', label: 'Diagnoses', icon: Heart },
      { path: '/app/medical/vitals', label: 'Vitals & Reports', icon: BarChart2 },
      { path: '/app/medical/ipd', label: 'IPD / Admission', icon: BedDouble },
    ],
  },
  {
    label: 'Pharmacy',
    icon: Pill,
    scope: 'app',
    permission: 'inventory.view',
    children: [
      { path: '/app/pharmacy', label: 'Medicine Stock', icon: Package },
      { path: '/app/pharmacy/dispense', label: 'Add Medicine', icon: Syringe },
      { path: '/app/pharmacy/expiry', label: 'Expiry Alerts', icon: AlertCircle },
    ],
  },
  {
    label: 'Laboratory',
    icon: FlaskConical,
    scope: 'app',
    permission: 'lab.view',
    children: [
      { path: '/app/lab/tests', label: 'Lab Tests', icon: FlaskConical },
      { path: '/app/lab/reports', label: 'Lab Reports', icon: FileText },
    ],
  },
  {
    label: 'Billing',
    icon: Receipt,
    scope: 'app',
    permission: 'billing.view',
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
    children: [
      { path: '/app/staff', label: 'Staff List', icon: Users },
      { path: '/app/staff/add', label: 'Add Staff', icon: UserPlus },
      { path: '/app/staff/attendance', label: 'Attendance', icon: CalendarClock },
    ],
  },
  {
    label: 'Role Management',
    icon: ShieldCheck,
    scope: 'app',
    permission: 'roles.view',
    children: [
      { path: '/app/roles', label: 'All Roles', icon: ShieldCheck },
      { path: '/app/roles/permissions', label: 'Permissions', icon: Lock },
    ],
  },
  {
    label: 'Reports',
    icon: BarChart2,
    scope: 'app',
    permission: 'reports.view',
    children: [
      { path: '/app/reports/daily', label: 'Daily Report', icon: FileText },
      { path: '/app/reports/monthly', label: 'Monthly Report', icon: BarChart2 },
    ],
  },
  {
    label: 'Settings',
    icon: Settings,
    scope: 'app',
    permission: 'settings.view',
    children: [
      { path: '/app/settings/clinic', label: 'Clinic Profile', icon: Hospital },
      { path: '/app/settings/password', label: 'Change Password', icon: KeyRound },
    ],
  },
];

const SUPERADMIN_MENU = [
  { path: '/superadmin/dashboard', label: 'Clinic Registry', icon: Settings, scope: 'superadmin' },
];

// ─── Collapsible Section Component (Accordion) ────────────────────────────
const SidebarSection = ({ item, permissions, isSuperAdmin, openSection, setOpenSection }) => {
  const location = useLocation();
  const isAnyChildActive = item.children?.some((c) => location.pathname.startsWith(c.path));
  const open = openSection === item.label;

  const hasAccess = !item.permission || isSuperAdmin || permissions.includes(item.permission);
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
          {item.children.map((child) => (
            <NavLink
              key={child.path}
              to={child.path}
              className={({ isActive }) => `nav-child-item ${isActive ? 'active' : ''}`}
            >
              <child.icon size={14} />
              <span>{child.label}</span>
            </NavLink>
          ))}
        </div>
      )}
    </div>
  );
};

// ─── Main Sidebar ───────────────────────────────────────────────────────────
export const Sidebar = () => {
  const { user, permissions } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  // Accordion: track which section label is open
  const getDefaultOpen = () => {
    const active = CLINIC_MENU.find((item) =>
      item.children?.some((c) => location.pathname.startsWith(c.path))
    );
    return active?.label || null;
  };
  const [openSection, setOpenSection] = useState(getDefaultOpen);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  const isSuperAdmin = permissions.includes('superadmin.all');
  const activeMenu = isSuperAdmin ? SUPERADMIN_MENU : CLINIC_MENU;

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
              />
            );
          }
          const hasAccess = !item.permission || isSuperAdmin || permissions.includes(item.permission);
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
          <div className="profile-mini">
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
