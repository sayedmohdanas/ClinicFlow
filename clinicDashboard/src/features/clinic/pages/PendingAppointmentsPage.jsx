import React, { useState, useEffect } from 'react';
import { ListChecks, UserCheck, X, AlertCircle, RefreshCw, Phone, Stethoscope, Clock } from 'lucide-react';
import { useSelector } from 'react-redux';

const API_BASE = 'http://localhost:5001/api/v1/clinic';

export const PendingAppointmentsPage = () => {
  const { token, clinic, permissions } = useSelector(s => s.auth);
  const clinicCode = clinic?.clinic_code;
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const headers = { 'Authorization': `Bearer ${token}`, 'x-clinic-code': clinicCode };

  const fetchPending = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API_BASE}/appointments?status=PENDING`, { headers });
      const data = await res.json();
      if (data.success) setAppointments(data.data);
      else setError(data.message);
    } catch {
      setError('Failed to load pending appointments.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchPending(); }, []);

  const handleConfirm = async (id) => {
    const res = await fetch(`${API_BASE}/appointments/${id}/confirm`, { method: 'PUT', headers });
    const data = await res.json();
    if (data.success) {
      setAppointments(prev => prev.filter(a => a.id !== id));
    } else {
      alert(data.message || 'Failed to confirm.');
    }
  };

  const handleCancel = async (id) => {
    if (!confirm('Reject this appointment request?')) return;
    const res = await fetch(`${API_BASE}/appointments/${id}/cancel`, { method: 'PUT', headers });
    const data = await res.json();
    if (data.success) {
      setAppointments(prev => prev.filter(a => a.id !== id));
    } else {
      alert(data.message || 'Failed to reject.');
    }
  };

  const canConfirm = permissions?.appointments?.includes('confirm') || permissions?.appointments?.includes('view');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ width: '42px', height: '42px', borderRadius: '10px', background: '#fef3c7', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <ListChecks size={20} style={{ color: '#b45309' }} />
          </div>
          <div>
            <h1 style={{ margin: 0, fontSize: '22px', fontWeight: 700 }}>Pending Requests</h1>
            <p style={{ margin: 0, fontSize: '13px', color: 'var(--text-secondary)' }}>Self-service appointment requests awaiting confirmation</p>
          </div>
        </div>
        <button onClick={fetchPending} style={{ padding: '8px 12px', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '8px', cursor: 'pointer', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', fontWeight: 600 }}>
          <RefreshCw size={14} /> Refresh
        </button>
      </div>

      {/* Info banner */}
      <div style={{ padding: '14px 16px', background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.25)', borderRadius: '10px', fontSize: '13px', color: '#92400e', display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
        <AlertCircle size={16} style={{ flexShrink: 0, marginTop: '1px' }} />
        <span>These are self-service appointment requests booked by patients via the patient portal. Confirming a request will allow the receptionist to add the patient to the OPD queue.</span>
      </div>

      {/* List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {loading && <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>Loading...</div>}
        {error && (
          <div style={{ padding: '16px', background: '#fee2e2', borderRadius: '10px', color: '#dc2626', fontSize: '13px', display: 'flex', gap: '8px', alignItems: 'center' }}>
            <AlertCircle size={16} /> {error}
          </div>
        )}
        {!loading && !error && appointments.length === 0 && (
          <div style={{ textAlign: 'center', padding: '60px 20px', background: 'var(--surface)', borderRadius: '12px', border: '1px solid var(--border)', color: 'var(--text-secondary)' }}>
            <ListChecks size={36} style={{ opacity: 0.3, marginBottom: '12px' }} />
            <p style={{ margin: 0, fontSize: '15px', fontWeight: 600 }}>No pending requests</p>
            <p style={{ margin: '6px 0 0', fontSize: '13px' }}>All self-service requests have been reviewed.</p>
          </div>
        )}
        {!loading && appointments.map(appt => (
          <div key={appt.id} style={{
            display: 'flex', gap: '14px', padding: '18px', borderRadius: '12px',
            border: '1.5px solid rgba(245,158,11,0.3)', background: 'rgba(254,243,199,0.3)',
            alignItems: 'flex-start'
          }}>
            {/* Avatar */}
            <div style={{ width: '44px', height: '44px', borderRadius: '10px', background: '#fef3c7', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '16px', color: '#b45309', flexShrink: 0 }}>
              {appt.patient_name?.[0]?.toUpperCase() || 'P'}
            </div>

            {/* Info */}
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '4px' }}>
                <span style={{ fontWeight: 700, fontSize: '15px' }}>{appt.patient_name}</span>
                {appt.patient_age && <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>· {appt.patient_age}y {appt.patient_gender || ''}</span>}
              </div>
              <div style={{ fontSize: '12px', color: 'var(--text-secondary)', display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                {appt.reason && <span><Stethoscope size={11} style={{ verticalAlign: 'middle', marginRight: '3px' }} />{appt.reason}</span>}
                {appt.patient_phone && <span><Phone size={11} style={{ verticalAlign: 'middle', marginRight: '3px' }} />{appt.patient_phone}</span>}
                <span><Clock size={11} style={{ verticalAlign: 'middle', marginRight: '3px' }} />{new Date(appt.appointment_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })} {appt.appointment_time || ''}</span>
              </div>
              {appt.notes && <p style={{ margin: '6px 0 0', fontSize: '12px', color: 'var(--text-secondary)', fontStyle: 'italic' }}>"{appt.notes}"</p>}
            </div>

            {/* Actions */}
            <div style={{ display: 'flex', gap: '8px', flexShrink: 0 }}>
              {canConfirm && (
                <button onClick={() => handleConfirm(appt.id)}
                  style={{ padding: '8px 16px', background: 'var(--primary)', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 700, cursor: 'pointer', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <UserCheck size={14} /> Confirm
                </button>
              )}
              <button onClick={() => handleCancel(appt.id)}
                style={{ padding: '8px 14px', background: '#fee2e2', color: '#dc2626', border: '1px solid #fecaca', borderRadius: '8px', fontWeight: 700, cursor: 'pointer', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <X size={14} /> Reject
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PendingAppointmentsPage;
