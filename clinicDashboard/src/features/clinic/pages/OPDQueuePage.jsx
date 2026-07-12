import React, { useState, useEffect, useCallback } from 'react';
import {
  Users, UserPlus, Bell, CheckCircle, SkipForward,
  Clock, Activity, Play, RotateCcw, Search,
  Volume2, ChevronRight, X, AlertCircle, Hash,
  Stethoscope, PhoneCall, FileText
} from 'lucide-react';
import { useGetQueueQuery, useWalkInMutation, useUpdateQueueStatusMutation } from '../../../services/queueApi';
import { PatientSearchOrCreate } from '../../../components/molecules/PatientSearchOrCreate';
import { DoctorSelect } from '../../../components/molecules/DoctorSelect';
import { ReceptionVitalsForm } from '../../../components/molecules/ReceptionVitalsForm';
import { useGenerateInvoiceMutation } from '../../../services/billingApi';
import { useNavigate } from 'react-router-dom';

// ─── Helpers ─────────────────────────────────────────────────────────────────
const pad = (n) => String(n).padStart(2, '0');

const elapsed = (since) => {
  if (!since) return '—';
  const diff = Math.floor((Date.now() - new Date(since).getTime()) / 1000);
  if (diff < 0) return '0s';
  const m = Math.floor(diff / 60);
  const s = diff % 60;
  return m > 0 ? `${m}m ${pad(s)}s` : `${s}s`;
};

const STATUS_META = {
  WAITING:     { bg: '#fef9c3', color: '#b45309', dot: '#f59e0b', label: 'Waiting' },
  CALLED:      { bg: 'rgba(99,102,241,0.12)', color: '#6366f1', dot: '#6366f1', label: 'Calling' },
  IN_ROOM:     { bg: 'rgba(16,185,129,0.1)', color: '#059669', dot: '#10b981', label: 'In Room' },
  COMPLETED:   { bg: '#dcfce7', color: '#16a34a', dot: '#22c55e', label: 'Completed' },
  SKIPPED:     { bg: '#fee2e2', color: '#dc2626', dot: '#ef4444', label: 'Skipped' },
};

// ─── Add Walk-in Modal ────────────────────────────────────────────────────────
const AddWalkInModal = ({ onClose }) => {
  const [selectedPatient, setSelectedPatient] = useState(null);
  
  const [form, setForm] = useState({ 
    visit_type: 'NEW_VISIT', 
    doctor_id: '', 
    notes: '',
    chief_complaint: '',
    vitals: [],
    is_emergency: false,
    has_previous_reports: false
  });
  const [walkIn, { isLoading }] = useWalkInMutation();
  
  const set = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }));
  const setDirect = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  const inputStyle = {
    width: '100%', padding: '10px 12px', borderRadius: '8px',
    border: '1.5px solid var(--border)', background: 'var(--bg)',
    color: 'var(--text)', fontSize: '13px', outline: 'none', boxSizing: 'border-box',
  };
  const labelStyle = {
    fontSize: '11px', fontWeight: 700, color: 'var(--text-secondary)',
    textTransform: 'uppercase', display: 'block', marginBottom: '5px'
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedPatient) return alert("Select a patient.");
    if (!form.doctor_id) return alert("Select a doctor.");

    try {
      const res = await walkIn({ ...form, patient_id: selectedPatient.id }).unwrap();
      onClose();
      if (res.data?.invoice?.id) {
        window.location.href = `/app/billing/invoices/${res.data.invoice.id}`;
      }
    } catch (err) {
      alert(err.data?.message || 'Failed to add walk-in.');
    }
  };

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
      onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="glass-card" style={{ width: '460px', padding: '28px', borderRadius: '16px', animation: 'fadeIn 0.2s ease', maxHeight: '90vh', overflowY: 'auto' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
          <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <UserPlus size={18} style={{ color: 'var(--primary)' }} /> Add Walk-in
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
            <div>
              <label style={labelStyle}>Visit Type</label>
              <select style={{ ...inputStyle, cursor: 'pointer' }} value={form.visit_type} onChange={set('visit_type')}>
                <option value="NEW_VISIT">New Visit</option>
                <option value="FOLLOW_UP">Follow-up</option>
              </select>
            </div>
            <div>
              <label style={labelStyle}>Assign Doctor <span style={{ color: '#ef4444' }}>*</span></label>
              <DoctorSelect value={form.doctor_id} onChange={(v) => setDirect('doctor_id', v)} />
            </div>
            <div>
              <label style={labelStyle}>Other Notes</label>
              <textarea style={{ ...inputStyle, resize: 'vertical', minHeight: '50px' }} placeholder="Optional notes" value={form.notes} onChange={set('notes')} />
            </div>

            <ReceptionVitalsForm formData={form} setFormData={setForm} />

            <div style={{ display: 'flex', gap: '10px', marginTop: '14px' }}>
              <button type="button" onClick={onClose}
                style={{ flex: 1, padding: '10px', background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: '8px', fontWeight: 600, cursor: 'pointer', fontSize: '13px', color: 'var(--text)' }}>
                Cancel
              </button>
              <button type="submit" disabled={isLoading}
                style={{ flex: 1, padding: '10px', background: 'var(--primary)', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 700, cursor: isLoading ? 'not-allowed' : 'pointer', fontSize: '13px', opacity: isLoading ? 0.7 : 1 }}>
                {isLoading ? 'Adding...' : 'Add to Queue'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

// ─── Queue Row ────────────────────────────────────────────────────────────────
const QueueRow = ({ entry, onStatusUpdate }) => {
  const s = STATUS_META[entry.status] || STATUS_META.WAITING;
  const visit = entry.visit || {};
  const patient = visit.patient || {};
  const doctor = visit.doctor || {};
  
  const waitMin = Math.floor((Date.now() - new Date(entry.created_at).getTime()) / 60000);
  const isLongWait = entry.status === 'WAITING' && waitMin >= 20;

  const [generateInvoice, { isLoading: isGenerating }] = useGenerateInvoiceMutation();
  const navigate = useNavigate();

  const handleGenerateInvoice = async () => {
    try {
      const res = await generateInvoice({ visit_id: visit.id }).unwrap();
      navigate(`/app/billing/invoices/${res.data.id}`);
    } catch (err) {
      alert("Failed to generate invoice");
    }
  };

  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: '12px', padding: '14px 16px',
      borderRadius: '12px', border: '1px solid var(--border)',
      background: entry.status === 'CALLED' ? 'rgba(99,102,241,0.04)' : 'var(--surface)',
      transition: 'all 0.2s',
      boxShadow: entry.status === 'CALLED' ? '0 0 0 2px rgba(99,102,241,0.25)' : 'none',
      animation: entry.status === 'CALLED' ? 'pulse 1.5s infinite' : 'none',
    }}>
      {/* Token Badge */}
      <div style={{ width: '44px', height: '44px', borderRadius: '10px', background: 'var(--primary-glow)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '13px', color: 'var(--primary)', flexShrink: 0 }}>
        {entry.token_number}
      </div>

      {/* Patient Info */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
          <span style={{ fontWeight: 700, fontSize: '14px' }}>{patient.name}</span>
          {patient.gender && <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>· {patient.gender}</span>}
          {isLongWait && (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '3px', fontSize: '10px', fontWeight: 700, color: '#b45309', background: '#fef3c7', padding: '1px 6px', borderRadius: '10px' }}>
              <AlertCircle size={9} /> Long wait
            </span>
          )}
        </div>
        <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '2px', display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <span><Stethoscope size={11} style={{ verticalAlign: 'middle', marginRight: '3px' }} />{visit.visit_type?.replace('_', ' ')}</span>
          <span>→ {doctor.name || 'Unassigned'}</span>
        </div>
      </div>

      {/* Waiting Time */}
      <div style={{ textAlign: 'center', minWidth: '70px', flexShrink: 0 }}>
        <p style={{ margin: 0, fontSize: '11px', color: 'var(--text-secondary)' }}>Time</p>
        <p style={{ margin: 0, fontSize: '13px', fontWeight: 700, color: isLongWait ? '#b45309' : 'var(--text)' }}>
          {waitMin >= 0 ? `${waitMin}m` : '0m'}
        </p>
      </div>

      {/* Status Pill */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '4px 12px', borderRadius: '20px', background: s.bg, color: s.color, fontSize: '12px', fontWeight: 700, flexShrink: 0 }}>
        <div style={{ width: '7px', height: '7px', borderRadius: '50%', background: s.dot,
          animation: entry.status === 'CALLED' || entry.status === 'IN_ROOM' ? 'pulse 1.2s infinite' : 'none'
        }} />
        {s.label}
      </div>

      {/* Action Buttons */}
      <div style={{ display: 'flex', gap: '6px', flexShrink: 0 }}>
        {entry.status === 'WAITING' && (
          <button onClick={() => onStatusUpdate(entry.id, 'CALLED')} title="Call Patient"
            style={{ padding: '6px 14px', background: 'var(--primary)', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 600, cursor: 'pointer', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '5px' }}>
            <Volume2 size={13} /> Call
          </button>
        )}
        {entry.status === 'CALLED' && (
          <button onClick={() => onStatusUpdate(entry.id, 'IN_ROOM')} title="Patient entered room"
            style={{ padding: '6px 12px', background: '#10b981', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 600, cursor: 'pointer', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '5px' }}>
            <Play size={13} /> In Room
          </button>
        )}
        {entry.status === 'IN_ROOM' && (
          <>
            <button onClick={() => navigate(`/app/consultation/${entry.visit_id}`)} title="Open Consultation Workspace"
              style={{ padding: '6px 12px', background: 'var(--primary)', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 600, cursor: 'pointer', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '5px' }}>
              <Activity size={13} /> Consult
            </button>
            <button onClick={() => onStatusUpdate(entry.id, 'COMPLETED')} title="Mark as done"
              style={{ padding: '6px 12px', background: '#16a34a', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 600, cursor: 'pointer', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '5px' }}>
              <CheckCircle size={13} /> Done
            </button>
          </>
        )}
        {entry.status === 'SKIPPED' && (
          <button onClick={() => onStatusUpdate(entry.id, 'WAITING')} title="Re-add to queue"
            style={{ padding: '6px 12px', background: 'rgba(99,102,241,0.1)', color: 'var(--primary)', border: '1px solid var(--primary)', borderRadius: '8px', fontWeight: 600, cursor: 'pointer', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '5px' }}>
            <RotateCcw size={13} /> Re-queue
          </button>
        )}

        {(entry.status === 'WAITING' || entry.status === 'CALLED') && (
          <button onClick={() => onStatusUpdate(entry.id, 'SKIPPED')} title="Skip"
            style={{ padding: '6px', background: 'transparent', border: '1px solid var(--border)', borderRadius: '8px', cursor: 'pointer', color: 'var(--text-secondary)' }}>
            <SkipForward size={14} />
          </button>
        )}
      </div>
      

    </div>
  );
};

// ─── Main OPD Queue Page ─────────────────────────────────────────────────────
export const OPDQueuePage = () => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [search, setSearch] = useState('');
  const [filterDoctor, setFilterDoctor] = useState('All');
  const [filterStatus, setFilterStatus] = useState('Active'); // Active = WAITING + CALLED + IN_ROOM
  const [ticker, setTicker] = useState(0);

  const { data: response, isLoading } = useGetQueueQuery(undefined, { pollingInterval: 5000 });
  const queue = response?.data || [];
  
  const [updateStatus] = useUpdateQueueStatusMutation();

  useEffect(() => {
    const t = setInterval(() => setTicker((x) => x + 1), 1000);
    return () => clearInterval(t);
  }, []);

  const handleStatusUpdate = async (id, status) => {
    try {
      await updateStatus({ id, status }).unwrap();
    } catch (err) {
      alert("Failed to update status");
    }
  };

  // Stats
  const waiting = queue.filter((p) => p.status === 'WAITING').length;
  const calling = queue.filter((p) => p.status === 'CALLED').length;
  const inRoom = queue.filter((p) => p.status === 'IN_ROOM').length;
  const completed = queue.filter((p) => p.status === 'COMPLETED').length;

  // Filter
  const STATUS_GROUPS = {
    Active: ['WAITING', 'CALLED', 'IN_ROOM'],
    All: Object.keys(STATUS_META),
    Completed: ['COMPLETED'],
    Skipped: ['SKIPPED'],
  };

  const filtered = queue.filter((p) => {
    const matchStatus = STATUS_GROUPS[filterStatus]?.includes(p.status) ?? true;
    const matchDoc = filterDoctor === 'All' || p.visit?.doctor?.id.toString() === filterDoctor;
    const matchSearch = p.visit?.patient?.name.toLowerCase().includes(search.toLowerCase()) ||
      p.token_number.toLowerCase().includes(search.toLowerCase());
    return matchStatus && matchDoc && matchSearch;
  });

  const activePatient = queue.find((p) => p.status === 'CALLED') || queue.find((p) => p.status === 'IN_ROOM');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

      {/* ── Header ─────────────────────────────────────────────────────── */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ width: '42px', height: '42px', borderRadius: '10px', background: 'rgba(99,102,241,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Activity size={20} style={{ color: 'var(--primary)' }} />
          </div>
          <div>
            <h1 style={{ margin: 0, fontSize: '22px', fontWeight: 700 }}>OPD Queue</h1>
            <p style={{ margin: 0, fontSize: '13px', color: 'var(--text-secondary)' }}>Live token management · {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
          </div>
        </div>
        <button onClick={() => setShowAddModal(true)}
          style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 20px', background: 'var(--primary)', color: '#fff', border: 'none', borderRadius: '10px', fontWeight: 700, cursor: 'pointer', fontSize: '14px' }}>
          <UserPlus size={16} /> Add Walk-in
        </button>
      </div>

      {/* ── Stat Cards ─────────────────────────────────────────────────── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '14px' }}>
        {[
          { label: 'Waiting', value: waiting, icon: Clock, color: '#f59e0b', bg: '#fef9c3' },
          { label: 'Being Called', value: calling, icon: Volume2, color: '#6366f1', bg: 'rgba(99,102,241,0.1)' },
          { label: 'In Room', value: inRoom, icon: Stethoscope, color: '#10b981', bg: 'rgba(16,185,129,0.1)' },
          { label: 'Completed', value: completed, icon: CheckCircle, color: '#16a34a', bg: '#dcfce7' },
        ].map(({ label, value, icon: Icon, color, bg }) => (
          <div key={label} className="glass-card" style={{ padding: '16px 18px', display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <Icon size={18} style={{ color }} />
            </div>
            <div>
              <p style={{ margin: 0, fontSize: '26px', fontWeight: 800 }}>{value}</p>
              <p style={{ margin: 0, fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 500 }}>{label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* ── Now Serving Banner ─────────────────────────────────────────── */}
      {activePatient && (
        <div style={{
          background: activePatient.status === 'CALLED'
            ? 'linear-gradient(135deg, #6366f1 0%, #818cf8 100%)'
            : 'linear-gradient(135deg, #10b981 0%, #34d399 100%)',
          borderRadius: '14px', padding: '18px 24px', color: '#fff',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div style={{ width: '52px', height: '52px', borderRadius: '12px', background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '16px', fontWeight: 900 }}>
              {activePatient.token_number}
            </div>
            <div>
              <p style={{ margin: 0, fontSize: '12px', opacity: 0.85 }}>
                {activePatient.status === 'CALLED' ? '📢 NOW CALLING' : '🩺 IN CONSULTATION'}
              </p>
              <p style={{ margin: '3px 0 2px', fontSize: '20px', fontWeight: 800 }}>{activePatient.visit?.patient?.name}</p>
              <p style={{ margin: 0, fontSize: '12px', opacity: 0.85 }}>{activePatient.visit?.visit_type?.replace('_', ' ')} · {activePatient.visit?.doctor?.name}</p>
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <p style={{ margin: 0, fontSize: '11px', opacity: 0.75 }}>
              {activePatient.status === 'CALLED' ? 'Called' : 'In room'} since
            </p>
            <p style={{ margin: 0, fontSize: '22px', fontWeight: 800 }}>
              {activePatient.called_at ? elapsed(activePatient.called_at) : '—'}
            </p>
          </div>
        </div>
      )}

      {/* ── Filters ────────────────────────────────────────────────────── */}
      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
        {/* Search */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 14px', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '8px', flex: 1, minWidth: '200px' }}>
          <Search size={14} style={{ color: 'var(--text-secondary)', flexShrink: 0 }} />
          <input type="text" placeholder="Search by name or token..." value={search} onChange={(e) => setSearch(e.target.value)}
            style={{ border: 'none', outline: 'none', background: 'transparent', width: '100%', fontSize: '13px', color: 'var(--text)' }} />
        </div>

        {/* Status Tabs */}
        <div style={{ display: 'flex', background: 'var(--bg)', borderRadius: '8px', padding: '3px', border: '1px solid var(--border)' }}>
          {['Active', 'All', 'Completed', 'Skipped'].map((f) => (
            <button key={f} onClick={() => setFilterStatus(f)}
              style={{ padding: '6px 14px', borderRadius: '6px', border: 'none', fontSize: '12px', fontWeight: 600, cursor: 'pointer', background: filterStatus === f ? 'var(--primary)' : 'transparent', color: filterStatus === f ? '#fff' : 'var(--text-secondary)', transition: 'all 0.2s' }}>
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* ── Queue List ─────────────────────────────────────────────────── */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {isLoading && <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>Loading queue...</div>}
        {!isLoading && filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--text-secondary)', background: 'var(--surface)', borderRadius: '12px', border: '1px solid var(--border)' }}>
            <Users size={36} style={{ opacity: 0.3, marginBottom: '12px' }} />
            <p style={{ margin: 0, fontSize: '15px', fontWeight: 600 }}>Queue is empty</p>
            <p style={{ margin: '6px 0 16px', fontSize: '13px' }}>Add walk-in patients to get started.</p>
            <button onClick={() => setShowAddModal(true)}
              style={{ padding: '10px 22px', background: 'var(--primary)', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 600, cursor: 'pointer', fontSize: '13px' }}>
              + Add Walk-in
            </button>
          </div>
        ) : filtered.map((p) => (
          <QueueRow
            key={p.id}
            entry={p}
            onStatusUpdate={handleStatusUpdate}
          />
        ))}
      </div>

      {/* Legend */}
      <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', padding: '12px 16px', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '10px', fontSize: '12px', color: 'var(--text-secondary)' }}>
        <strong style={{ color: 'var(--text)' }}>Status Guide:</strong>
        {Object.entries(STATUS_META).map(([status, s]) => (
          <span key={status} style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
            <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: s.dot, display: 'inline-block' }} />
            {s.label}
          </span>
        ))}
        <span style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '4px' }}>
          <Clock size={12} /> Updates live
        </span>
      </div>

      {/* Walk-in Modal */}
      {showAddModal && (
        <AddWalkInModal onClose={() => setShowAddModal(false)} />
      )}

      {/* Pulse animation */}
      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.6; }
        }
      `}</style>
    </div>
  );
};

export default OPDQueuePage;
