import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users, UserPlus, Search, Phone, Mail, Briefcase,
  Edit, Power, PowerOff, Filter, MoreVertical, Loader2, AlertCircle, Trash2, Key, X
} from 'lucide-react';
import { useGetStaffQuery, useUpdateStaffStatusMutation, useDeleteStaffMutation, useResetStaffPasswordMutation } from '../../../services/staffApi';

// MOCK_STAFF removed; using API now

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
  const { data: staffResponse, isLoading, error } = useGetStaffQuery();
  const [updateStatus] = useUpdateStaffStatusMutation();
  const [deleteStaff] = useDeleteStaffMutation();
  const [resetStaffPassword] = useResetStaffPasswordMutation();
  
  const staff = staffResponse?.data || [];
  
  const [search, setSearch] = useState('');
  const [filterRole, setFilterRole] = useState('All');
  const [filterStatus, setFilterStatus] = useState('All');
  const [resetPasswordTarget, setResetPasswordTarget] = useState(null);
  const [newPassword, setNewPassword] = useState('');
  const [isResetting, setIsResetting] = useState(false);

  const filtered = staff.filter((s) => {
    const profile = s.staff_profile || {};
    const matchSearch = s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.role.toLowerCase().includes(search.toLowerCase()) ||
      (profile.department || '').toLowerCase().includes(search.toLowerCase());
    
    const matchRole = filterRole === 'All' || (s.role_info?.name || s.role) === filterRole;
    
    const isStatusActive = s.status === 'ACTIVE';
    const uiStatus = isStatusActive ? 'Active' : 'Inactive';
    const matchStatus = filterStatus === 'All' || uiStatus === filterStatus;
    
    return matchSearch && matchRole && matchStatus;
  });

  const toggleStatus = async (id, currentStatus) => {
    try {
      const newStatus = currentStatus === 'ACTIVE' ? 'DISABLED' : 'ACTIVE';
      await updateStatus({ id, status: newStatus }).unwrap();
    } catch (err) {
      alert(err?.data?.message || 'Failed to update status.');
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Are you sure you want to delete ${name}? This action cannot be undone.`)) return;
    try {
      await deleteStaff(id).unwrap();
    } catch (err) {
      alert(err?.data?.message || 'Failed to delete staff member.');
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (!newPassword || newPassword.length < 6) {
      alert('Password must be at least 6 characters.');
      return;
    }
    setIsResetting(true);
    try {
      await resetStaffPassword({ id: resetPasswordTarget.id, newPassword }).unwrap();
      alert('Password reset successfully.');
      setResetPasswordTarget(null);
      setNewPassword('');
    } catch (err) {
      alert(err?.data?.message || 'Failed to reset password.');
    } finally {
      setIsResetting(false);
    }
  };

  const roles = ['All', ...new Set(staff.map((s) => s.role_info?.name || 'Unassigned'))];

  // Stats
  const total = staff.length;
  const active = staff.filter((s) => s.status === 'ACTIVE').length;
  const doctors = staff.filter((s) => s.role_info?.name === 'Doctor').length;

  if (isLoading) {
    return (
      <div style={{ padding: '40px', display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
        <Loader2 size={32} className="animate-spin" style={{ color: 'var(--primary)' }} />
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ padding: '40px', display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
        <div style={{ textAlign: 'center', color: '#ef4444' }}>
          <AlertCircle size={40} style={{ margin: '0 auto 10px' }} />
          <p>Failed to load staff list.</p>
        </div>
      </div>
    );
  }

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
              const isStatusActive = s.status === 'ACTIVE';
              const uiStatus = isStatusActive ? 'Active' : 'Inactive';
              const profile = s.staff_profile || {};
              const roleName = s.role_info?.name || s.role;
              
              const roleStyle = ROLE_COLORS[roleName] || { bg: 'var(--bg)', color: 'var(--text-secondary)' };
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
                      {roleName}
                    </span>
                  </td>
                  {/* Dept */}
                  <td style={{ padding: '14px 16px', fontSize: '13px', color: 'var(--text-secondary)' }}>{profile.department || '-'}</td>
                  {/* Contact */}
                  <td style={{ padding: '14px 16px' }}>
                    <div style={{ fontSize: '12px', display: 'flex', flexDirection: 'column', gap: '3px' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '5px', color: 'var(--text)' }}><Phone size={11} />{profile.phone || 'N/A'}</span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '5px', color: 'var(--text-secondary)' }}><Mail size={11} />{s.email}</span>
                    </div>
                  </td>
                  {/* Shift */}
                  <td style={{ padding: '14px 16px', fontSize: '13px', color: 'var(--text-secondary)' }}>{profile.shift || '-'}</td>
                  {/* Joined */}
                  <td style={{ padding: '14px 16px', fontSize: '12px', color: 'var(--text-secondary)' }}>{profile.join_date ? new Date(profile.join_date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '-'}</td>
                  {/* Status */}
                  <td style={{ padding: '14px 16px' }}>
                    <span style={{ display: 'inline-block', padding: '3px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: 700, background: isStatusActive ? '#dcfce7' : '#fee2e2', color: isStatusActive ? '#16a34a' : '#dc2626' }}>
                      {uiStatus}
                    </span>
                  </td>
                  {/* Actions */}
                  <td style={{ padding: '14px 16px' }}>
                    <div style={{ display: 'flex', gap: '6px' }}>
                      <button onClick={() => navigate(`/app/staff/edit/${s.id}`)} title="Edit"
                        style={{ padding: '5px 10px', background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', fontWeight: 600, color: 'var(--text)' }}>
                        <Edit size={12} /> Edit
                      </button>
                      <button onClick={() => toggleStatus(s.id, s.status)} title={isStatusActive ? 'Deactivate' : 'Activate'}
                        style={{ padding: '5px 10px', borderRadius: '6px', cursor: 'pointer', border: 'none', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', fontWeight: 600, background: isStatusActive ? 'rgba(239,68,68,0.1)' : 'rgba(22,163,74,0.1)', color: isStatusActive ? '#dc2626' : '#16a34a' }}>
                        {isStatusActive ? <PowerOff size={12} /> : <Power size={12} />}
                      </button>
                      <button onClick={() => setResetPasswordTarget({ id: s.id, name: s.name })} title="Reset Password"
                        style={{ padding: '5px 10px', background: 'rgba(59,130,246,0.1)', border: 'none', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', fontWeight: 600, color: '#3b82f6' }}>
                        <Key size={12} />
                      </button>
                      <button onClick={() => handleDelete(s.id, s.name)} title="Delete"
                        style={{ padding: '5px 10px', background: 'rgba(239,68,68,0.1)', border: 'none', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', fontWeight: 600, color: '#dc2626' }}>
                        <Trash2 size={12} />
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

      {/* Reset Password Modal */}
      {resetPasswordTarget && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div style={{ background: 'var(--surface)', padding: '24px', borderRadius: '12px', width: '100%', maxWidth: '400px', boxShadow: '0 10px 25px rgba(0,0,0,0.1)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 700 }}>Reset Password</h3>
              <button onClick={() => { setResetPasswordTarget(null); setNewPassword(''); }} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)' }}>
                <X size={20} />
              </button>
            </div>
            <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginBottom: '20px' }}>
              Enter a new password for <strong>{resetPasswordTarget.name}</strong>.
            </p>
            <form onSubmit={handleResetPassword}>
              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '6px' }}>NEW PASSWORD</label>
                <input 
                  type="text" 
                  value={newPassword} 
                  onChange={(e) => setNewPassword(e.target.value)} 
                  placeholder="At least 6 characters"
                  style={{ width: '100%', boxSizing: 'border-box', padding: '10px 12px', borderRadius: '8px', border: '1.5px solid var(--border)', background: 'var(--bg)', color: 'var(--text)', fontSize: '13px', outline: 'none' }}
                  required
                />
              </div>
              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                <button type="button" onClick={() => { setResetPasswordTarget(null); setNewPassword(''); }} style={{ padding: '8px 16px', background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: '8px', cursor: 'pointer', fontWeight: 600, color: 'var(--text)' }}>
                  Cancel
                </button>
                <button type="submit" disabled={isResetting} style={{ padding: '8px 16px', background: 'var(--primary)', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 600, color: '#fff', opacity: isResetting ? 0.7 : 1 }}>
                  {isResetting ? 'Resetting...' : 'Reset Password'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default StaffListPage;
