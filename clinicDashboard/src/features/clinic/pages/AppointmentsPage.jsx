import React, { useState } from 'react';
import {
  CalendarCheck, Plus, Clock, CheckCircle, X, RefreshCw,
  User, Phone, Stethoscope, Activity, Search,
  AlertCircle, CalendarClock, UserCheck, FlaskConical
} from 'lucide-react';
import { useSelector } from 'react-redux';
import { 
  useGetAppointmentsQuery, 
  useCreateAppointmentMutation, 
  useCancelAppointmentMutation 
} from '../../../services/appointmentApi';
import { useCheckInMutation } from '../../../services/queueApi';

import { PatientSearchOrCreate } from '../../../components/molecules/PatientSearchOrCreate';
import { DoctorSelect } from '../../../components/molecules/DoctorSelect';
import { ReceptionVitalsForm } from '../../../components/molecules/ReceptionVitalsForm';
import LabRequisitionsDrawer from '../components/LabRequisitionsDrawer';

const STATUS_META = {
  SCHEDULED:  { bg: '#fef3c7', color: '#b45309', dot: '#f59e0b', label: 'Scheduled' },
  CHECKED_IN: { bg: 'rgba(16,185,129,0.1)', color: '#059669', dot: '#10b981', label: 'Checked In' },
  COMPLETED:  { bg: '#dcfce7', color: '#16a34a', dot: '#22c55e', label: 'Completed' },
  CANCELLED:  { bg: '#fee2e2', color: '#dc2626', dot: '#ef4444', label: 'Cancelled' },
};

const inputStyle = {
  width: '100%', padding: '10px 12px', borderRadius: '8px',
  border: '1.5px solid var(--border)', background: 'var(--bg)',
  color: 'var(--text)', fontSize: '13px', outline: 'none',
  fontFamily: 'inherit', boxSizing: 'border-box',
};

const labelStyle = {
  fontSize: '11px', fontWeight: 700, color: 'var(--text-secondary)',
  textTransform: 'uppercase', display: 'block', marginBottom: '5px'
};

// ─── Book Appointment Modal ──────────────────────────────────────────────────
const BookModal = ({ onClose }) => {
  const [selectedPatient, setSelectedPatient] = useState(null);
  
  const [form, setForm] = useState({
    doctor_id: '', appointment_date: new Date().toISOString().split('T')[0],
    appointment_time: '', visit_type: 'NEW_VISIT', notes: ''
  });

  const [createAppointment, { isLoading: loading }] = useCreateAppointmentMutation();
  const set = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }));
  const setDirect = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedPatient) return alert("Please select a patient.");
    if (!form.doctor_id) return alert("Please select a doctor.");
    if (!form.appointment_time) return alert("Please select an appointment time.");

    try {
      await createAppointment({
        ...form,
        patient_id: selectedPatient.id
      }).unwrap();
      onClose();
    } catch (err) {
      alert(err.data?.message || 'Failed to book appointment.');
    }
  };

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', overflowY: 'auto', padding: '20px' }}
      onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="glass-card" style={{ width: '560px', padding: '28px', borderRadius: '16px', animation: 'fadeIn 0.2s ease', maxHeight: '90vh', overflowY: 'visible' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
          <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <CalendarCheck size={18} style={{ color: 'var(--primary)' }} /> Book Appointment
          </h3>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)' }}>
            <X size={20} />
          </button>
        </div>

        {/* Patient Selection block */}
        <div style={{ padding: '14px', background: 'var(--bg)', borderRadius: '10px', border: '1px solid var(--border)', marginBottom: '16px' }}>
          {selectedPatient ? (
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontWeight: 700, fontSize: '14px' }}>{selectedPatient.name}</div>
                <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{selectedPatient.phone} · {selectedPatient.patient_code}</div>
              </div>
              <button onClick={() => setSelectedPatient(null)} style={{ background: 'none', border: 'none', color: 'var(--primary)', cursor: 'pointer', fontSize: '12px', fontWeight: 600 }}>Change</button>
            </div>
          ) : (
            <div>
              <label style={labelStyle}>Search Patient <span style={{ color: '#ef4444' }}>*</span></label>
              <PatientSearchOrCreate onSelect={setSelectedPatient} />
            </div>
          )}
        </div>

        {selectedPatient && (
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {/* Appointment Details */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <div>
                <label style={labelStyle}>Date <span style={{ color: '#ef4444' }}>*</span></label>
                <input style={inputStyle} type="date" value={form.appointment_date} onChange={set('appointment_date')} required />
              </div>
              <div>
                <label style={labelStyle}>Time <span style={{ color: '#ef4444' }}>*</span></label>
                <input style={inputStyle} type="time" value={form.appointment_time} onChange={set('appointment_time')} required />
              </div>
            </div>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <div>
                <label style={labelStyle}>Visit Type</label>
                <select style={{ ...inputStyle, cursor: 'pointer' }} value={form.visit_type} onChange={set('visit_type')}>
                  <option value="NEW_VISIT">New Visit</option>
                  <option value="FOLLOW_UP">Follow-up</option>
                </select>
              </div>
              <div>
                <label style={labelStyle}>Doctor <span style={{ color: '#ef4444' }}>*</span></label>
                <DoctorSelect value={form.doctor_id} onChange={(v) => setDirect('doctor_id', v)} />
              </div>
            </div>

            <div>
              <label style={labelStyle}>Notes / Reason</label>
              <textarea style={{ ...inputStyle, resize: 'vertical', minHeight: '60px' }} placeholder="Additional notes..." value={form.notes} onChange={set('notes')} />
            </div>

            <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
              <button type="button" onClick={onClose}
                style={{ flex: 1, padding: '10px', background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: '8px', fontWeight: 600, cursor: 'pointer', fontSize: '13px', color: 'var(--text)' }}>
                Cancel
              </button>
              <button type="submit" disabled={loading}
                style={{ flex: 2, padding: '10px', background: 'var(--primary)', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 700, cursor: loading ? 'not-allowed' : 'pointer', fontSize: '13px', opacity: loading ? 0.7 : 1 }}>
                {loading ? 'Booking...' : '✓ Book Appointment'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

// ─── Check-In Modal ──────────────────────────────────────────────────────
const CheckInModal = ({ appointment, onClose }) => {
  const [checkIn, { isLoading: loading }] = useCheckInMutation();
  const [formData, setFormData] = useState({
    chief_complaint: '',
    vitals: [],
    is_emergency: false,
    has_previous_reports: false
  });

  const handleCheckIn = async (e) => {
    e.preventDefault();
    try {
      await checkIn({ appointmentId: appointment.id, data: formData }).unwrap();
      onClose();
    } catch (err) {
      alert(err.data?.message || 'Failed to check in patient.');
    }
  };

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
      onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="glass-card" style={{ width: '420px', padding: '28px', borderRadius: '16px', animation: 'fadeIn 0.2s ease' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
          <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Activity size={16} style={{ color: '#10b981' }} /> Confirm Check-In
          </h3>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)' }}>
            <X size={18} />
          </button>
        </div>

        {/* Patient Summary */}
        <div style={{ padding: '12px', background: 'rgba(99,102,241,0.06)', borderRadius: '8px', marginBottom: '16px' }}>
          <p style={{ margin: 0, fontWeight: 700, fontSize: '14px' }}>{appointment.patient?.name}</p>
          <p style={{ margin: '3px 0 0', fontSize: '12px', color: 'var(--text-secondary)' }}>
            {appointment.visit_type} · {appointment.appointment_time}
          </p>
        </div>

        <div style={{ maxHeight: '50vh', overflowY: 'auto', paddingRight: '8px', marginBottom: '16px' }}>
          <ReceptionVitalsForm formData={formData} setFormData={setFormData} />
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <button type="button" onClick={onClose} style={{ flex: 1, padding: '10px', background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: '8px', fontWeight: 600, cursor: 'pointer', fontSize: '13px', color: 'var(--text)' }}>Cancel</button>
          <button type="button" onClick={handleCheckIn} disabled={loading}
            style={{ flex: 2, padding: '10px', background: '#10b981', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 700, cursor: loading ? 'not-allowed' : 'pointer', fontSize: '13px', opacity: loading ? 0.7 : 1 }}>
            {loading ? 'Checking in...' : 'Check-In & Queue →'}
          </button>
        </div>
      </div>
    </div>
  );
};

// ─── Appointment Card ────────────────────────────────────────────────────────
const AppointmentCard = ({ appt, onCheckIn, onOpenLab }) => {
  const s = STATUS_META[appt.status] || STATUS_META.SCHEDULED;
  const [cancelAppointment] = useCancelAppointmentMutation();

  const handleCancel = async () => {
    if (confirm('Cancel this appointment?')) {
      await cancelAppointment(appt.id);
    }
  };

  return (
    <div style={{
      display: 'flex', gap: '14px', padding: '16px', borderRadius: '12px',
      border: '1px solid var(--border)', background: 'var(--surface)',
      alignItems: 'flex-start', transition: 'all 0.2s'
    }}>
      {/* Time */}
      <div style={{ textAlign: 'center', minWidth: '52px', flexShrink: 0 }}>
        <p style={{ margin: 0, fontSize: '13px', fontWeight: 800, color: 'var(--primary)' }}>{appt.appointment_time || '--:--'}</p>
      </div>

      {/* Info */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <span style={{ fontWeight: 700, fontSize: '14px' }}>{appt.patient?.name}</span>
          <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>· {appt.patient?.gender || ''}</span>
        </div>
        <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '3px', display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          {appt.visit_type && <span><Stethoscope size={11} style={{ verticalAlign: 'middle' }} /> {appt.visit_type.replace('_', ' ')}</span>}
          {appt.patient?.phone && <span><Phone size={11} style={{ verticalAlign: 'middle' }} /> {appt.patient.phone}</span>}
          {appt.doctor?.name && <span>→ {appt.doctor.name}</span>}
        </div>
        {appt.notes && (
          <div style={{ marginTop: '6px', fontSize: '12px', color: 'var(--text-secondary)' }}>
            <strong>Notes:</strong> {appt.notes}
          </div>
        )}
      </div>

      {/* Status & Actions */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '8px', flexShrink: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '5px', padding: '3px 10px', borderRadius: '20px', background: s.bg, color: s.color, fontSize: '11px', fontWeight: 700 }}>
          <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: s.dot }} />
          {s.label}
        </div>
        <div style={{ display: 'flex', gap: '6px' }}>
          <button onClick={() => onOpenLab(appt.patient)}
            style={{ padding: '5px 12px', background: 'rgba(99,102,241,0.1)', color: 'var(--primary)', border: '1px solid rgba(99,102,241,0.2)', borderRadius: '7px', fontWeight: 600, cursor: 'pointer', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '4px' }}>
            <FlaskConical size={12} /> Lab Requisitions
          </button>
          {appt.status === 'SCHEDULED' && (
            <button onClick={() => onCheckIn(appt)}
              style={{ padding: '5px 12px', background: '#10b981', color: '#fff', border: 'none', borderRadius: '7px', fontWeight: 600, cursor: 'pointer', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <UserCheck size={12} /> Check-In
            </button>
          )}
          {appt.status === 'SCHEDULED' && (
            <button onClick={handleCancel}
              style={{ padding: '5px 8px', background: 'transparent', border: '1px solid var(--border)', borderRadius: '7px', cursor: 'pointer', color: 'var(--text-secondary)' }} title="Cancel">
              <X size={13} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

// ─── Main Appointments Page ──────────────────────────────────────────────────
export const AppointmentsPage = () => {
  const today = new Date().toISOString().split('T')[0];

  const [showBook, setShowBook] = useState(false);
  const [checkInTarget, setCheckInTarget] = useState(null);
  const [labReqPatient, setLabReqPatient] = useState(null);
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [search, setSearch] = useState('');
  const [selectedDate, setSelectedDate] = useState(today);

  const { data: response, isLoading: loading, error, refetch } = useGetAppointmentsQuery({ date: selectedDate });
  const appointments = response?.data || [];

  const filtered = appointments.filter(a => {
    const matchStatus = filterStatus === 'ALL' || a.status === filterStatus;
    const matchSearch = !search || a.patient?.name?.toLowerCase().includes(search.toLowerCase()) || a.patient?.phone?.includes(search);
    return matchStatus && matchSearch;
  });

  const stats = {
    total: appointments.length,
    scheduled: appointments.filter(a => a.status === 'SCHEDULED').length,
    checkedIn: appointments.filter(a => a.status === 'CHECKED_IN').length,
    completed: appointments.filter(a => a.status === 'COMPLETED').length,
    cancelled: appointments.filter(a => a.status === 'CANCELLED').length,
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ width: '42px', height: '42px', borderRadius: '10px', background: 'rgba(99,102,241,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <CalendarCheck size={20} style={{ color: 'var(--primary)' }} />
          </div>
          <div>
            <h1 style={{ margin: 0, fontSize: '22px', fontWeight: 700 }}>Appointments</h1>
            <p style={{ margin: 0, fontSize: '13px', color: 'var(--text-secondary)' }}>
              {new Date(selectedDate).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
            </p>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          <input type="date" value={selectedDate} onChange={e => setSelectedDate(e.target.value)}
            style={{ padding: '8px 12px', border: '1px solid var(--border)', borderRadius: '8px', background: 'var(--surface)', color: 'var(--text)', fontSize: '13px', cursor: 'pointer', outline: 'none' }} />
          <button onClick={refetch} style={{ padding: '8px 12px', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '8px', cursor: 'pointer', color: 'var(--text-secondary)' }} title="Refresh">
            <RefreshCw size={16} />
          </button>
          <button onClick={() => setShowBook(true)}
            style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 20px', background: 'var(--primary)', color: '#fff', border: 'none', borderRadius: '10px', fontWeight: 700, cursor: 'pointer', fontSize: '14px' }}>
            <Plus size={16} /> Book Appointment
          </button>
        </div>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px' }}>
        {[
          { label: 'Total', value: stats.total, color: '#6366f1', bg: 'rgba(99,102,241,0.1)', icon: CalendarClock },
          { label: 'Scheduled', value: stats.scheduled, color: '#f59e0b', bg: '#fef3c7', icon: Clock },
          { label: 'Checked In', value: stats.checkedIn, color: '#10b981', bg: 'rgba(16,185,129,0.1)', icon: Activity },
          { label: 'Completed', value: stats.completed, color: '#16a34a', bg: '#dcfce7', icon: CheckCircle },
        ].map(({ label, value, color, bg, icon: Icon }) => (
          <div key={label} className="glass-card" style={{ padding: '14px 16px', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ width: '36px', height: '36px', borderRadius: '8px', background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <Icon size={16} style={{ color }} />
            </div>
            <div>
              <p style={{ margin: 0, fontSize: '22px', fontWeight: 800 }}>{value}</p>
              <p style={{ margin: 0, fontSize: '11px', color: 'var(--text-secondary)', fontWeight: 500 }}>{label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 14px', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '8px', flex: 1, minWidth: '200px' }}>
          <Search size={14} style={{ color: 'var(--text-secondary)' }} />
          <input type="text" placeholder="Search by name or phone..." value={search} onChange={e => setSearch(e.target.value)}
            style={{ border: 'none', outline: 'none', background: 'transparent', width: '100%', fontSize: '13px', color: 'var(--text)' }} />
        </div>
        <div style={{ display: 'flex', background: 'var(--bg)', borderRadius: '8px', padding: '3px', border: '1px solid var(--border)' }}>
          {['ALL', 'SCHEDULED', 'CHECKED_IN', 'COMPLETED', 'CANCELLED'].map(f => (
            <button key={f} onClick={() => setFilterStatus(f)}
              style={{ padding: '6px 12px', borderRadius: '6px', border: 'none', fontSize: '11px', fontWeight: 600, cursor: 'pointer', background: filterStatus === f ? 'var(--primary)' : 'transparent', color: filterStatus === f ? '#fff' : 'var(--text-secondary)', transition: 'all 0.2s' }}>
              {f === 'ALL' ? 'All' : STATUS_META[f]?.label || f}
            </button>
          ))}
        </div>
      </div>

      {/* List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {loading && (
          <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>Loading appointments...</div>
        )}
        {error && (
          <div style={{ padding: '16px', background: '#fee2e2', borderRadius: '10px', color: '#dc2626', fontSize: '13px', display: 'flex', gap: '8px', alignItems: 'center' }}>
            <AlertCircle size={16} /> Failed to load appointments.
          </div>
        )}
        {!loading && !error && filtered.length === 0 && (
          <div style={{ textAlign: 'center', padding: '60px 20px', background: 'var(--surface)', borderRadius: '12px', border: '1px solid var(--border)', color: 'var(--text-secondary)' }}>
            <CalendarCheck size={36} style={{ opacity: 0.3, marginBottom: '12px' }} />
            <p style={{ margin: 0, fontSize: '15px', fontWeight: 600 }}>No appointments found</p>
            <p style={{ margin: '6px 0 16px', fontSize: '13px' }}>
              {filterStatus !== 'ALL' ? 'Try changing the filter.' : 'Book the first appointment for today.'}
            </p>
            <button onClick={() => setShowBook(true)}
              style={{ padding: '10px 22px', background: 'var(--primary)', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 600, cursor: 'pointer', fontSize: '13px' }}>
              + Book Appointment
            </button>
          </div>
        )}
        {!loading && filtered.map(appt => (
          <AppointmentCard
            key={appt.id}
            appt={appt}
            onCheckIn={setCheckInTarget}
            onOpenLab={setLabReqPatient}
          />
        ))}
      </div>

      {/* Modals */}
      {showBook && (
        <BookModal onClose={() => setShowBook(false)} />
      )}
      {checkInTarget && (
        <CheckInModal
          appointment={checkInTarget}
          onClose={() => setCheckInTarget(null)}
        />
      )}
      <LabRequisitionsDrawer
        isOpen={!!labReqPatient}
        onClose={() => setLabReqPatient(null)}
        patientId={labReqPatient?.id}
        patientName={labReqPatient?.name}
      />

      <style>{`@keyframes fadeIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }`}</style>
    </div>
  );
};

export default AppointmentsPage;
