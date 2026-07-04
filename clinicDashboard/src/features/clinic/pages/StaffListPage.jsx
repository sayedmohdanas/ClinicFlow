import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users, UserPlus, Search, Phone, Mail, Briefcase,
  Edit, Power, PowerOff, Filter, MoreVertical
} from 'lucide-react';

// ─── Mock staff data ─────────────────────────────────────────────────────────
const MOCK_STAFF = [
  { id: 1, name: 'Dr. Arjun Sharma', role: 'Doctor', department: 'General Medicine', phone: '9876543210', email: 'arjun@clinic.com', shift: 'Morning', joinDate: '2023-01-15', status: 'Active', photo: null },
  { id: 2, name: 'Priya Verma', role: 'Nurse', department: 'Gynaecology', phone: '9823456780', email: 'priya@clinic.com', shift: 'Evening', joinDate: '2023-03-20', status: 'Active', photo: null },
  { id: 3, name: 'Rajan Singh', role: 'Receptionist', department: 'Administration', phone: '9811223344', email: 'rajan@clinic.com', shift: 'Full Day', joinDate: '2022-08-10', status: 'Active', photo: null },
  { id: 4, name: 'Meena Patel', role: 'Pharmacist', department: 'Pharmacy', phone: '9900112233', email: 'meena@clinic.com', shift: 'Morning', joinDate: '2023-06-01', status: 'Inactive', photo: null },
  { id: 5, name: 'Dr. Farida Khan', role: 'Doctor', department: 'Paediatrics', phone: '9988776655', email: 'farida@clinic.com', shift: 'Rotational', joinDate: '2021-11-22', status: 'Active', photo: null },
  { id: 6, name: 'Suresh Kumar', role: 'Lab Technician', department: 'Laboratory', phone: '9765432100', email: 'suresh@clinic.com', shift: 'Morning', joinDate: '2024-01-05', status: 'Active', photo: null },
];

const ROLE_COLORS = {
  Doctor: { bg: 'rgba(99,102,241,0.1)', color: '#6366f1' },
  Nurse: { bg: 'rgba(236,72,153,0.1)', color: '#ec4899' },
  Receptionist: { bg: 'rgba(245,158,11,0.1)', color: '#f59e0b' },
  Pharmacist: { bg: 'rgba(16,185,129,0.1)', color: '#10b981' },
  'Lab Technician': { bg: 'rgba(59,130,246,0.1)', color: '#3b82f6' },
  Accountant: { bg: 'rgba(168,85,247,0.1)', color: '#a855f7' },
  Admin: { bg: 'rgba(239,68,68,0.1)', color: '#ef4444' },
};

export const StaffListPage = () => {
  const navigate = useNavigate();
  const [staff, setStaff] = useState(MOCK_STAFF);
  const [search, setSearch] = useState('');
  const [filterRole, setFilterRole] = useState('All');
  const [filterStatus, setFilterStatus] = useState('All');

  const filtered = staff.filter((s) => {
    const matchSearch = s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.role.toLowerCase().includes(search.toLowerCase()) ||
      s.department.toLowerCase().includes(search.toLowerCase());
    const matchRole = filterRole === 'All' || s.role === filterRole;
    const matchStatus = filterStatus === 'All' || s.status === filterStatus;
    return matchSearch && matchRole && matchStatus;
  });

  const toggleStatus = (id) => {
    setStaff((prev) => prev.map((s) =>
      s.id === id ? { ...s, status: s.status === 'Active' ? 'Inactive' : 'Active' } : s
    ));
  };

  const roles = ['All', ...new Set(MOCK_STAFF.map((s) => s.role))];

  // Stats
  const total = staff.length;
  const active = staff.filter((s) => s.status === 'Active').length;
  const doctors = staff.filter((s) => s.role === 'Doctor').length;

  return (
    <div style={{ padding: '8px' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ width: '42px', height: '42px', borderRadius: '10px', background: 'rgba(99,102,241,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Users size={20} style={{ color: 'var(--primary)' }} />
          </div>
          <div>
            <h1 style={{ margin: 0, fontSize: '22px', fontWeight: 700 }}>Staff Management</h1>
            <p style={{ margin: 0, fontSize: '13px', color: 'var(--text-secondary)' }}>Manage clinic staff and their system access</p>
          </div>
        </div>
        <button onClick={() => navigate('/app/staff/add')}
          style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 20px', background: 'var(--primary)', color: '#fff', border: 'none', borderRadius: '10px', fontWeight: 600, cursor: 'pointer', fontSize: '14px' }}>
          <UserPlus size={16} /> Add Staff
        </button>
      </div>

      {/* Summary Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '24px' }}>
        {[
          { label: 'Total Staff', value: total, icon: Users, color: '#6366f1', bg: 'rgba(99,102,241,0.1)' },
          { label: 'Active Staff', value: active, icon: Power, color: '#16a34a', bg: '#dcfce7' },
          { label: 'Doctors', value: doctors, icon: Briefcase, color: '#3b82f6', bg: 'rgba(59,130,246,0.1)' },
        ].map(({ label, value, icon: Icon, color, bg }) => (
          <div key={label} className="glass-card" style={{ padding: '18px 20px', display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div style={{ width: '44px', height: '44px', borderRadius: '10px', background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <Icon size={20} style={{ color }} />
            </div>
            <div>
              <p style={{ margin: 0, fontSize: '26px', fontWeight: 800, color: 'var(--text)' }}>{value}</p>
              <p style={{ margin: 0, fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 500 }}>{label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: '12px', marginBottom: '20px', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 14px', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '8px', flex: 1, minWidth: '220px' }}>
          <Search size={15} style={{ color: 'var(--text-secondary)', flexShrink: 0 }} />
          <input type="text" placeholder="Search by name, role, department..." value={search} onChange={(e) => setSearch(e.target.value)}
            style={{ border: 'none', outline: 'none', background: 'transparent', width: '100%', fontSize: '13px', color: 'var(--text)' }} />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Filter size={14} style={{ color: 'var(--text-secondary)' }} />
          <select value={filterRole} onChange={(e) => setFilterRole(e.target.value)}
            style={{ padding: '8px 12px', border: '1px solid var(--border)', borderRadius: '8px', background: 'var(--surface)', color: 'var(--text)', fontSize: '13px', cursor: 'pointer', outline: 'none' }}>
            {roles.map((r) => <option key={r}>{r}</option>)}
          </select>
          <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}
            style={{ padding: '8px 12px', border: '1px solid var(--border)', borderRadius: '8px', background: 'var(--surface)', color: 'var(--text)', fontSize: '13px', cursor: 'pointer', outline: 'none' }}>
            {['All', 'Active', 'Inactive'].map((s) => <option key={s}>{s}</option>)}
          </select>
        </div>
      </div>

      {/* Staff Table */}
      <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '12px', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: 'var(--bg)' }}>
              {['Staff Member', 'Role', 'Department', 'Contact', 'Shift', 'Joined', 'Status', 'Actions'].map((h) => (
                <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontSize: '11px', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', whiteSpace: 'nowrap' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr><td colSpan={8} style={{ padding: '48px', textAlign: 'center', color: 'var(--text-secondary)', fontSize: '14px' }}>No staff members found.</td></tr>
            ) : filtered.map((s) => {
              const roleStyle = ROLE_COLORS[s.role] || { bg: 'var(--bg)', color: 'var(--text-secondary)' };
              return (
                <tr key={s.id} style={{ borderBottom: '1px solid var(--border)', transition: 'background 0.15s' }}
                  onMouseEnter={(e) => e.currentTarget.style.background = 'var(--bg)'}
                  onMouseLeave={(e) => e.currentTarget.style.background = ''}>
                  {/* Staff Member */}
                  <td style={{ padding: '14px 16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: roleStyle.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px', fontWeight: 700, color: roleStyle.color, flexShrink: 0 }}>
                        {s.name.split(' ').map((n) => n[0]).slice(0, 2).join('')}
                      </div>
                      <span style={{ fontWeight: 600, fontSize: '13px', color: 'var(--text)' }}>{s.name}</span>
                    </div>
                  </td>
                  {/* Role */}
                  <td style={{ padding: '14px 16px' }}>
                    <span style={{ display: 'inline-block', padding: '3px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: 700, background: roleStyle.bg, color: roleStyle.color }}>
                      {s.role}
                    </span>
                  </td>
                  {/* Dept */}
                  <td style={{ padding: '14px 16px', fontSize: '13px', color: 'var(--text-secondary)' }}>{s.department}</td>
                  {/* Contact */}
                  <td style={{ padding: '14px 16px' }}>
                    <div style={{ fontSize: '12px', display: 'flex', flexDirection: 'column', gap: '3px' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '5px', color: 'var(--text)' }}><Phone size={11} />{s.phone}</span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '5px', color: 'var(--text-secondary)' }}><Mail size={11} />{s.email}</span>
                    </div>
                  </td>
                  {/* Shift */}
                  <td style={{ padding: '14px 16px', fontSize: '13px', color: 'var(--text-secondary)' }}>{s.shift}</td>
                  {/* Joined */}
                  <td style={{ padding: '14px 16px', fontSize: '12px', color: 'var(--text-secondary)' }}>{new Date(s.joinDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</td>
                  {/* Status */}
                  <td style={{ padding: '14px 16px' }}>
                    <span style={{ display: 'inline-block', padding: '3px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: 700, background: s.status === 'Active' ? '#dcfce7' : '#fee2e2', color: s.status === 'Active' ? '#16a34a' : '#dc2626' }}>
                      {s.status}
                    </span>
                  </td>
                  {/* Actions */}
                  <td style={{ padding: '14px 16px' }}>
                    <div style={{ display: 'flex', gap: '6px' }}>
                      <button title="Edit"
                        style={{ padding: '5px 10px', background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', fontWeight: 600, color: 'var(--text)' }}>
                        <Edit size={12} /> Edit
                      </button>
                      <button onClick={() => toggleStatus(s.id)} title={s.status === 'Active' ? 'Deactivate' : 'Activate'}
                        style={{ padding: '5px 10px', borderRadius: '6px', cursor: 'pointer', border: 'none', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', fontWeight: 600, background: s.status === 'Active' ? 'rgba(239,68,68,0.1)' : 'rgba(22,163,74,0.1)', color: s.status === 'Active' ? '#dc2626' : '#16a34a' }}>
                        {s.status === 'Active' ? <PowerOff size={12} /> : <Power size={12} />}
                        {s.status === 'Active' ? 'Deactivate' : 'Activate'}
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <p style={{ marginTop: '12px', fontSize: '12px', color: 'var(--text-secondary)', textAlign: 'right' }}>
        Showing {filtered.length} of {total} staff members
      </p>
    </div>
  );
};

export default StaffListPage;
