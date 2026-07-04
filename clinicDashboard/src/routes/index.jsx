import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { PrivateRoute, PermissionGuard } from './guards';
import LoginPage from '../features/auth/pages/LoginPage';
import AdminLoginPage from '../features/auth/pages/AdminLoginPage';
import DashboardLayout from '../components/layouts/DashboardLayout';
import SuperAdminDashboard from '../features/superadmin/pages/SuperAdminDashboard';
import AddPatientPage from '../features/clinic/pages/AddPatientPage';
import AddMedicinePage from '../features/clinic/pages/AddMedicinePage';
import AddStaffPage from '../features/clinic/pages/AddStaffPage';
import StaffListPage from '../features/clinic/pages/StaffListPage';
import ClinicDashboard from '../features/clinic/pages/ClinicDashboard';
import OPDQueuePage from '../features/clinic/pages/OPDQueuePage';

// ─── Module Placeholder ──────────────────────────────────────────────────────
const ModulePage = ({ title, icon, description, soon }) => (
  <div style={{ padding: '8px' }}>
    <div className="glass-card" style={{
      padding: '40px 36px',
      maxWidth: '700px',
      margin: '0 auto',
      textAlign: 'center',
    }}>
      {icon && (
        <div style={{
          width: '64px', height: '64px',
          background: 'var(--primary-glow)',
          borderRadius: '16px',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          margin: '0 auto 20px',
          fontSize: '28px',
        }}>
          {icon}
        </div>
      )}
      <h2 style={{ fontSize: '22px', fontWeight: 700, marginBottom: '10px' }}>{title}</h2>
      <p style={{ color: 'var(--text-secondary)', fontSize: '14px', lineHeight: 1.7 }}>
        {description || 'This module is being set up. Full UI and data management will be available in the next release.'}
      </p>
      {soon && (
        <span style={{
          display: 'inline-block',
          marginTop: '20px',
          background: 'var(--primary-glow)',
          color: 'var(--primary)',
          padding: '4px 14px',
          borderRadius: '20px',
          fontSize: '12px',
          fontWeight: 700,
        }}>
          Coming Soon
        </span>
      )}
    </div>
  </div>
);

// ─── Routes ──────────────────────────────────────────────────────────────────
export const AppRoutes = () => {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/admin-login" element={<AdminLoginPage />} />

      {/* ── Protected Clinic Staff / Doctor Routes ── */}
      <Route element={<PrivateRoute />}>
        <Route path="/app" element={<DashboardLayout />}>
          <Route index element={<Navigate to="/app/dashboard" replace />} />

          {/* Dashboard */}
          <Route path="dashboard" element={<ClinicDashboard />} />

          {/* Patients */}
          <Route path="patients" element={
            <PermissionGuard requiredPermission="patients.view">
              <ModulePage title="Patient Registry" icon="👤" description="View and manage all registered patients. Search, filter, and access patient records in one place." />
            </PermissionGuard>
          } />
          <Route path="patients/add" element={
            <PermissionGuard requiredPermission="patients.view">
              <AddPatientPage />
            </PermissionGuard>
          } />
          <Route path="patients/queue" element={
            <PermissionGuard requiredPermission="patients.view">
              <OPDQueuePage />
            </PermissionGuard>
          } />
          <Route path="patients/history" element={
            <PermissionGuard requiredPermission="patients.view">
              <ModulePage title="Visit History" icon="📁" description="Browse complete patient visit history, diagnosis logs, and prescription records." />
            </PermissionGuard>
          } />

          {/* Medical */}
          <Route path="medical/prescriptions" element={
            <PermissionGuard requiredPermission="medical.view">
              <ModulePage title="Prescriptions" icon="📝" description="Create, view, and print prescriptions. Link medicines with patient diagnoses instantly." />
            </PermissionGuard>
          } />
          <Route path="medical/diagnoses" element={
            <PermissionGuard requiredPermission="medical.view">
              <ModulePage title="Diagnoses" icon="🩺" description="Maintain structured ICD-based or custom diagnosis records for all patients." />
            </PermissionGuard>
          } />
          <Route path="medical/vitals" element={
            <PermissionGuard requiredPermission="medical.view">
              <ModulePage title="Vitals & Reports" icon="📈" description="Track blood pressure, weight, temperature, SpO2 and other vital signs over time." />
            </PermissionGuard>
          } />
          <Route path="medical/ipd" element={
            <PermissionGuard requiredPermission="medical.view">
              <ModulePage title="IPD / Admission" icon="🛏️" description="Manage inpatient admissions, bed assignments, ward transfers and discharge summaries." />
            </PermissionGuard>
          } />

          {/* Pharmacy */}
          <Route path="pharmacy" element={
            <PermissionGuard requiredPermission="inventory.view">
              <ModulePage title="Medicine Stock" icon="💊" description="Pharmacy inventory management — add stock, track quantities, view batch details." />
            </PermissionGuard>
          } />
          <Route path="pharmacy/dispense" element={
            <PermissionGuard requiredPermission="inventory.view">
              <AddMedicinePage />
            </PermissionGuard>
          } />
          <Route path="pharmacy/expiry" element={
            <PermissionGuard requiredPermission="inventory.view">
              <ModulePage title="Expiry Alerts" icon="⚠️" description="View medicines nearing expiry. Receive automated low-stock and expiry notifications." />
            </PermissionGuard>
          } />

          {/* Laboratory */}
          <Route path="lab/tests" element={
            <PermissionGuard requiredPermission="lab.view">
              <ModulePage title="Lab Tests" icon="🔬" description="Order laboratory tests, track processing status, and link results to patient records." />
            </PermissionGuard>
          } />
          <Route path="lab/reports" element={
            <PermissionGuard requiredPermission="lab.view">
              <ModulePage title="Lab Reports" icon="📄" description="View, download, and share completed lab reports with patients and doctors." />
            </PermissionGuard>
          } />

          {/* Billing */}
          <Route path="billing/invoices" element={
            <PermissionGuard requiredPermission="billing.view">
              <ModulePage title="Invoices" icon="🧾" description="Generate patient invoices for consultations, procedures, medicines and lab tests." />
            </PermissionGuard>
          } />
          <Route path="billing/payments" element={
            <PermissionGuard requiredPermission="billing.view">
              <ModulePage title="Payments" icon="💳" description="Track payments received, pending dues, and payment method breakdown." />
            </PermissionGuard>
          } />

          {/* Staff */}
          <Route path="staff" element={
            <PermissionGuard requiredPermission="staff.view">
              <StaffListPage />
            </PermissionGuard>
          } />
          <Route path="staff/add" element={
            <PermissionGuard requiredPermission="staff.view">
              <AddStaffPage />
            </PermissionGuard>
          } />
          <Route path="staff/attendance" element={
            <PermissionGuard requiredPermission="staff.view">
              <ModulePage title="Attendance" icon="📅" description="Mark and track daily attendance for all clinic staff members." />
            </PermissionGuard>
          } />

          {/* Role Management */}
          <Route path="roles" element={
            <PermissionGuard requiredPermission="roles.view">
              <ModulePage title="All Roles" icon="🛡️" description="Define custom roles for your clinic — Doctor, Nurse, Receptionist, Lab Technician, etc." />
            </PermissionGuard>
          } />
          <Route path="roles/permissions" element={
            <PermissionGuard requiredPermission="roles.view">
              <ModulePage title="Permissions" icon="🔒" description="Assign granular module permissions to each role. Control access to every section of the system." />
            </PermissionGuard>
          } />

          {/* Reports */}
          <Route path="reports/daily" element={
            <PermissionGuard requiredPermission="reports.view">
              <ModulePage title="Daily Report" icon="📊" description="Today's patient count, revenue, prescriptions issued and medicines dispensed." />
            </PermissionGuard>
          } />
          <Route path="reports/monthly" element={
            <PermissionGuard requiredPermission="reports.view">
              <ModulePage title="Monthly Report" icon="📈" description="Comprehensive monthly statistics with charts, comparisons and downloadable PDF reports." />
            </PermissionGuard>
          } />

          {/* Settings */}
          <Route path="settings/clinic" element={
            <PermissionGuard requiredPermission="settings.view">
              <ModulePage title="Clinic Profile" icon="🏥" description="Update clinic details, logo, address and contact information visible to patients." />
            </PermissionGuard>
          } />
          <Route path="settings/password" element={
            <PermissionGuard requiredPermission="settings.view">
              <ModulePage title="Change Password" icon="🔑" description="Update your account password. Use a strong and unique password for security." />
            </PermissionGuard>
          } />
        </Route>

        {/* ── Super Admin Control Routes ── */}
        <Route path="/superadmin" element={<DashboardLayout />}>
          <Route index element={<Navigate to="/superadmin/dashboard" replace />} />
          <Route path="dashboard" element={
            <PermissionGuard requiredPermission="superadmin.all">
              <SuperAdminDashboard />
            </PermissionGuard>
          } />
        </Route>
      </Route>

      {/* Catch-all */}
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
};
