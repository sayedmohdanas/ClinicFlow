import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { PrivateRoute, PermissionGuard } from './guards';
import LoginPage from '../features/auth/pages/LoginPage';
import AdminLoginPage from '../features/auth/pages/AdminLoginPage';
import DashboardLayout from '../components/layouts/DashboardLayout';
import { SuperAdminDashboard } from '../features/superadmin/pages/SuperAdminDashboard';
import { PatientProfilePage } from '../features/clinic/pages/PatientProfilePage';
import PatientListPage from '../features/clinic/pages/PatientListPage';
import AddMedicinePage from '../features/clinic/pages/AddMedicinePage';
import MedicineStockPage from '../features/clinic/pages/MedicineStockPage';
import { StaffFormPage } from '../features/clinic/pages/StaffFormPage';
import { StaffListPage } from '../features/clinic/pages/StaffListPage';
import ClinicDashboard from '../features/clinic/pages/ClinicDashboard';
import OPDQueuePage from '../features/clinic/pages/OPDQueuePage';
import VisitHistoryPage from '../features/clinic/pages/VisitHistoryPage';
import AppointmentsPage from '../features/clinic/pages/AppointmentsPage';
import PendingAppointmentsPage from '../features/clinic/pages/PendingAppointmentsPage';
import { RoleListPage } from '../features/clinic/pages/RoleListPage';
import { RoleFormPage } from '../features/clinic/pages/RoleFormPage';
import { BillingInvoicesPage } from '../features/clinic/pages/BillingInvoicesPage';
import { BillingPaymentsPage } from '../features/clinic/pages/BillingPaymentsPage';
import { InvoiceDetailsPage } from '../features/clinic/pages/InvoiceDetailsPage';
import { UserProfilePage } from '../features/profile/pages/UserProfilePage';
import { ClinicSettingsPage } from '../features/settings/pages/ClinicSettingsPage';
import { ChangePasswordPage } from '../features/settings/pages/ChangePasswordPage';
import ReportsDashboardPage from '../features/clinic/pages/ReportsDashboardPage';
import ConsultationWorkspacePage from '../features/clinic/pages/ConsultationWorkspacePage';
import ConsultationHistoryPage from '../features/clinic/pages/ConsultationHistoryPage';
import CompletedConsultationPage from '../features/clinic/pages/CompletedConsultationPage';
import DiagnosesAnalyticsPage from '../features/clinic/pages/DiagnosesAnalyticsPage';
import LabReportsPage from '../features/clinic/pages/LabReportsPage';
import PharmacyPage from '../features/clinic/pages/PharmacyPage';
import LabRequestsPage from '../features/clinic/pages/LabRequestsPage';
import ConsultationServicesPage from '../features/master/pages/ConsultationServicesPage';
import LabTestsPage from '../features/master/pages/LabTestsPage';
import ProceduresPage from '../features/master/pages/ProceduresPage';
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

          {/* User Profile */}
          <Route path="profile" element={<UserProfilePage />} />

          {/* Appointments */}
          <Route path="appointments" element={
            <PermissionGuard requiredPermission="appointments.view">
              <AppointmentsPage />
            </PermissionGuard>
          } />
          <Route path="appointments/book" element={
            <PermissionGuard requiredPermission="appointments.view">
              <AppointmentsPage />
            </PermissionGuard>
          } />
          <Route path="appointments/pending" element={
            <PermissionGuard requiredPermission="appointments.view">
              <PendingAppointmentsPage />
            </PermissionGuard>
          } />

          {/* Patients */}
          <Route path="patients" element={
            <PermissionGuard requiredPermission="patients.view">
              <PatientListPage />
            </PermissionGuard>
          } />
          <Route path="patients/:id" element={
            <PermissionGuard requiredPermission="patients.view">
              <PatientProfilePage />
            </PermissionGuard>
          } />
          <Route path="patients/queue" element={
            <PermissionGuard requiredPermission="patients.view">
              <OPDQueuePage />
            </PermissionGuard>
          } />
          <Route path="patients/history" element={
            <PermissionGuard requiredPermission="patients.view">
              <VisitHistoryPage />
            </PermissionGuard>
          } />
          
          {/* Consultation Workspace */}
          <Route path="consultation/:visitId" element={
            <PermissionGuard requiredPermission="appointments.view">
              <ConsultationWorkspacePage />
            </PermissionGuard>
          } />

          {/* Medical */}
          <Route path="medical/consultations" element={
            <PermissionGuard requiredPermission="medical.view">
              <ConsultationHistoryPage />
            </PermissionGuard>
          } />
          <Route path="medical/consultations/:visitId" element={
            <PermissionGuard requiredPermission="medical.view">
              <CompletedConsultationPage />
            </PermissionGuard>
          } />
          <Route path="medical/diagnoses" element={
            <PermissionGuard requiredPermission="medical.view">
              <DiagnosesAnalyticsPage />
            </PermissionGuard>
          } />
          <Route path="medical/labs" element={
            <PermissionGuard requiredPermission="medical.view">
              <LabReportsPage />
            </PermissionGuard>
          } />
          {/* is for admit patient
          <Route path="medical/ipd" element={
            <PermissionGuard requiredPermission="medical.view">
              <ModulePage title="IPD / Admission" icon="🛏️" description="Manage inpatient admissions, bed assignments, ward transfers and discharge summaries." />
            </PermissionGuard>
          } />
          */}

          <Route path="pharmacy" element={
            <PermissionGuard requiredPermission="inventory.view">
              <MedicineStockPage />
            </PermissionGuard>
          } />
          <Route path="pharmacy/add" element={
            <PermissionGuard requiredPermission="inventory.view">
              <AddMedicinePage />
            </PermissionGuard>
          } />
          <Route path="pharmacy/dispense" element={
            <PermissionGuard requiredPermission="inventory.view">
              <PharmacyPage />
            </PermissionGuard>
          } />
          <Route path="pharmacy/expiry" element={
            <PermissionGuard requiredPermission="inventory.view">
              <ModulePage title="Expiry Alerts" icon="⚠️" description="View medicines nearing expiry. Receive automated low-stock and expiry notifications." />
            </PermissionGuard>
          } />

          {/* Laboratory */}
          <Route path="lab/tests" element={
            <PermissionGuard requiredPermission="medical.view">
              <LabRequestsPage />
            </PermissionGuard>
          } />
          <Route path="lab/collection" element={
            <PermissionGuard requiredPermission="medical.view">
              <LabRequestsPage />
            </PermissionGuard>
          } />
          <Route path="lab/processing" element={
            <PermissionGuard requiredPermission="medical.view">
              <LabRequestsPage />
            </PermissionGuard>
          } />
          <Route path="lab/billing" element={
            <PermissionGuard requiredPermission="medical.view">
              <LabRequestsPage />
            </PermissionGuard>
          } />
          <Route path="lab/reports" element={
            <PermissionGuard requiredPermission="lab.view">
              <LabReportsPage />
            </PermissionGuard>
          } />

          {/* Billing */}
          <Route path="billing/invoices" element={
            <PermissionGuard requiredPermission="billing.view">
              <BillingInvoicesPage />
            </PermissionGuard>
          } />
          <Route path="billing/invoices/:id" element={
            <PermissionGuard requiredPermission="billing.view">
              <InvoiceDetailsPage />
            </PermissionGuard>
          } />
          <Route path="billing/payments" element={
            <PermissionGuard requiredPermission="billing.view">
              <BillingPaymentsPage />
            </PermissionGuard>
          } />

          {/* Staff */}
          <Route path="staff" element={
            <PermissionGuard requiredPermission="staff.view">
              <StaffListPage />
            </PermissionGuard>
          } />
          <Route path="staff/add" element={
            <PermissionGuard requiredPermission="staff.create">
              <StaffFormPage />
            </PermissionGuard>
          } />
          <Route path="staff/edit/:id" element={
            <PermissionGuard requiredPermission="staff.update">
              <StaffFormPage />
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
              <RoleListPage />
            </PermissionGuard>
          } />
          <Route path="roles/add" element={
            <PermissionGuard requiredPermission="roles.create">
              <RoleFormPage />
            </PermissionGuard>
          } />
          <Route path="roles/edit/:id" element={
            <PermissionGuard requiredPermission="roles.update">
              <RoleFormPage />
            </PermissionGuard>
          } />

          {/* Reports */}
          <Route path="reports" element={
            <PermissionGuard requiredPermission="reports.view">
              <ReportsDashboardPage />
            </PermissionGuard>
          } />

          {/* Master Data */}
          <Route path="master/consultation-services" element={
            <PermissionGuard requiredPermission="master.view">
              <ConsultationServicesPage />
            </PermissionGuard>
          } />
          <Route path="master/lab-tests" element={
            <PermissionGuard requiredPermission="master.view">
              <LabTestsPage />
            </PermissionGuard>
          } />
          <Route path="master/procedures" element={
            <PermissionGuard requiredPermission="master.view">
              <ProceduresPage />
            </PermissionGuard>
          } />

          {/* Settings */}
          <Route path="settings/clinic" element={
            <PermissionGuard requiredPermission="settings.view">
              <ClinicSettingsPage />
            </PermissionGuard>
          } />
          <Route path="settings/password" element={<ChangePasswordPage />} />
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
