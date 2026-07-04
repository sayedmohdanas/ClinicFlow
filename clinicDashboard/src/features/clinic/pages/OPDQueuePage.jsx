import React, { useState, useEffect, useCallback } from 'react';
import {
  Users, UserPlus, Bell, CheckCircle, SkipForward,
  Clock, Activity, Play, RotateCcw, Search,
  Volume2, ChevronRight, X, AlertCircle, Hash,
  Stethoscope, PhoneCall
} from 'lucide-react';

// ─── Helpers ─────────────────────────────────────────────────────────────────
const pad = (n) => String(n).padStart(2, '0');

const elapsed = (since) => {
  const diff = Math.floor((Date.now() - since) / 1000);
  const m = Math.floor(diff / 60);
  const s = diff % 60;
  return m > 0 ? `${m}m ${pad(s)}s` : `${s}s`;
};

const DOCTORS = ['Dr. Arjun Sharma', 'Dr. Farida Khan', 'Dr. Priya Nair'];
const REASONS = ['Fever / Cold', 'BP Check-up', 'Diabetes Follow-up', 'Skin Allergy', 'Back Pain', 'General Check-up', 'Thyroid Test', 'Eye Pain', 'Stomach Ache', 'Other'];

let TOKEN_COUNTER = 7; // starts after mock data
const nextToken = () => `T-${pad(++TOKEN_COUNTER)}`;

const STATUS_META = {
  Waiting:     { bg: '#fef9c3', color: '#b45309', dot: '#f59e0b' },
  Calling:     { bg: 'rgba(99,102,241,0.12)', color: '#6366f1', dot: '#6366f1' },
  'In Room':   { bg: 'rgba(16,185,129,0.1)', color: '#059669', dot: '#10b981' },
  Completed:   { bg: '#dcfce7', color: '#16a34a', dot: '#22c55e' },
  Skipped:     { bg: '#fee2e2', color: '#dc2626', dot: '#ef4444' },
};

// ─── Mock Initial Queue ───────────────────────────────────────────────────────
const makeQueue = () => {
  const now = Date.now();
  return [
    { id: 1, token: 'T-01', name: 'Rahul Sharma',   age: 34, reason: 'Fever / Cold',        doctor: DOCTORS[0], status: 'Completed',  addedAt: now - 90 * 60000, calledAt: now - 70 * 60000 },
    { id: 2, token: 'T-02', name: 'Priya Singh',    age: 28, reason: 'BP Check-up',          doctor: DOCTORS[0], status: 'Completed',  addedAt: now - 75 * 60000, calledAt: now - 55 * 60000 },
    { id: 3, token: 'T-03', name: 'Mohan Kumar',    age: 52, reason: 'Diabetes Follow-up',   doctor: DOCTORS[1], status: 'In Room',    addedAt: now - 40 * 60000, calledAt: now - 15 * 60000 },
    { id: 4, token: 'T-04', name: 'Aisha Bano',     age: 22, reason: 'Skin Allergy',         doctor: DOCTORS[0], status: 'Calling',    addedAt: now - 30 * 60000, calledAt: now - 2 * 60000  },
    { id: 5, token: 'T-05', name: 'Suresh Patel',   age: 45, reason: 'Back Pain',            doctor: DOCTORS[1], status: 'Waiting',    addedAt: now - 20 * 60000 },
    { id: 6, token: 'T-06', name: 'Neha Gupta',     age: 31, reason: 'Thyroid Test',         doctor: DOCTORS[0], status: 'Waiting',    addedAt: now - 12 * 60000 },
  ];
};

// ─── Add Walk-in Modal ────────────────────────────────────────────────────────
const AddWalkInModal = ({ onClose, onAdd }) => {
  const [form, setForm] = useState({ name: '', age: '', reason: REASONS[0], doctor: DOCTORS[0], phone: '' });
  const set = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }));

  const inputStyle = {
    width: '100%', padding: '10px 12px', borderRadius: '8px',
    border: '1.5px solid var(--border)', background: 'var(--bg)',
    color: 'var(--text)', fontSize: '13px', outline: 'none',
    fontFamily: 'inherit', boxSizing: 'border-box',
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    onAdd({ ...form, age: Number(form.age) || 0 });
    onClose();
  };

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
      onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="glass-card" style={{ width: '440px', padding: '28px', borderRadius: '16px', animation: 'fadeIn 0.2s ease' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
          <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <UserPlus size={18} style={{ color: 'var(--primary)' }} /> Add Walk-in Patient
          </h3>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)' }}>
            <X size={20} />
          </button>
        </div>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 80px', gap: '10px' }}>
            <div>
              <label style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', display: 'block', marginBottom: '5px' }}>
                Patient Name <span style={{ color: '#ef4444' }}>*</span>
              </label>
              <input style={inputStyle} placeholder="Full name" value={form.name} onChange={set('name')} required />
            </div>
            <div>
              <label style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', display: 'block', marginBottom: '5px' }}>Age</label>
              <input style={inputStyle} type="number" placeholder="Yrs" value={form.age} onChange={set('age')} min="0" max="120" />
            </div>
          </div>
          <div>
            <label style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', display: 'block', marginBottom: '5px' }}>Phone</label>
            <input style={inputStyle} type="tel" placeholder="+91 XXXXX XXXXX" value={form.phone} onChange={set('phone')} />
          </div>
          <div>
            <label style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', display: 'block', marginBottom: '5px' }}>Reason / Chief Complaint</label>
            <select style={{ ...inputStyle, appearance: 'none' }} value={form.reason} onChange={set('reason')}>
              {REASONS.map((r) => <option key={r}>{r}</option>)}
            </select>
          </div>
          <div>
            <label style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', display: 'block', marginBottom: '5px' }}>Assign Doctor</label>
            <select style={{ ...inputStyle, appearance: 'none' }} value={form.doctor} onChange={set('doctor')}>
              {DOCTORS.map((d) => <option key={d}>{d}</option>)}
            </select>
          </div>
          <div style={{ display: 'flex', gap: '10px', marginTop: '4px' }}>
            <button type="button" onClick={onClose}
              style={{ flex: 1, padding: '10px', background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: '8px', fontWeight: 600, cursor: 'pointer', fontSize: '13px', color: 'var(--text)' }}>
              Cancel
            </button>
            <button type="submit"
              style={{ flex: 1, padding: '10px', background: 'var(--primary)', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 700, cursor: 'pointer', fontSize: '13px' }}>
              Add to Queue
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// ─── Queue Row ────────────────────────────────────────────────────────────────
const QueueRow = ({ patient, onCall, onInRoom, onComplete, onSkip, onRequeue, ticker }) => {
  const s = STATUS_META[patient.status] || STATUS_META.Waiting;
  const waitMin = Math.floor((Date.now() - patient.addedAt) / 60000);
  const isLongWait = patient.status === 'Waiting' && waitMin >= 20;

  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: '12px', padding: '14px 16px',
      borderRadius: '12px', border: '1px solid var(--border)',
      background: patient.status === 'Calling' ? 'rgba(99,102,241,0.04)' : 'var(--surface)',
      transition: 'all 0.2s',
      boxShadow: patient.status === 'Calling' ? '0 0 0 2px rgba(99,102,241,0.25)' : 'none',
      animation: patient.status === 'Calling' ? 'pulse 1.5s infinite' : 'none',
    }}>
      {/* Token Badge */}
      <div style={{ width: '44px', height: '44px', borderRadius: '10px', background: 'var(--primary-glow)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '13px', color: 'var(--primary)', flexShrink: 0 }}>
        {patient.token}
      </div>

      {/* Patient Info */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
          <span style={{ fontWeight: 700, fontSize: '14px' }}>{patient.name}</span>
          {patient.age > 0 && <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>· {patient.age}y</span>}
          {isLongWait && (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '3px', fontSize: '10px', fontWeight: 700, color: '#b45309', background: '#fef3c7', padding: '1px 6px', borderRadius: '10px' }}>
              <AlertCircle size={9} /> Long wait
            </span>
          )}
        </div>
        <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '2px', display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <span><Stethoscope size={11} style={{ verticalAlign: 'middle', marginRight: '3px' }} />{patient.reason}</span>
          <span>→ {patient.doctor.split(' ').slice(0, 2).join(' ')}</span>
        </div>
      </div>

      {/* Waiting Time */}
      <div style={{ textAlign: 'center', minWidth: '70px', flexShrink: 0 }}>
        <p style={{ margin: 0, fontSize: '11px', color: 'var(--text-secondary)' }}>Waiting</p>
        <p style={{ margin: 0, fontSize: '13px', fontWeight: 700, color: isLongWait ? '#b45309' : 'var(--text)' }}>
          {waitMin}m
        </p>
      </div>

      {/* Status Pill */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '4px 12px', borderRadius: '20px', background: s.bg, color: s.color, fontSize: '12px', fontWeight: 700, flexShrink: 0 }}>
        <div style={{ width: '7px', height: '7px', borderRadius: '50%', background: s.dot,
          animation: patient.status === 'Calling' || patient.status === 'In Room' ? 'pulse 1.2s infinite' : 'none'
        }} />
        {patient.status}
      </div>

      {/* Action Buttons */}
      <div style={{ display: 'flex', gap: '6px', flexShrink: 0 }}>
        {patient.status === 'Waiting' && (
          <button onClick={() => onCall(patient.id)} title="Call Patient"
            style={{ padding: '6px 14px', background: 'var(--primary)', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 600, cursor: 'pointer', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '5px' }}>
            <Volume2 size={13} /> Call
          </button>
        )}
        {patient.status === 'Calling' && (
          <button onClick={() => onInRoom(patient.id)} title="Patient entered room"
            style={{ padding: '6px 12px', background: '#10b981', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 600, cursor: 'pointer', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '5px' }}>
            <Play size={13} /> In Room
          </button>
        )}
        {patient.status === 'In Room' && (
          <button onClick={() => onComplete(patient.id)} title="Mark as done"
            style={{ padding: '6px 12px', background: '#16a34a', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 600, cursor: 'pointer', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '5px' }}>
            <CheckCircle size={13} /> Done
          </button>
        )}
        {patient.status === 'Skipped' && (
          <button onClick={() => onRequeue(patient.id)} title="Re-add to queue"
            style={{ padding: '6px 12px', background: 'rgba(99,102,241,0.1)', color: 'var(--primary)', border: '1px solid var(--primary)', borderRadius: '8px', fontWeight: 600, cursor: 'pointer', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '5px' }}>
            <RotateCcw size={13} /> Re-queue
          </button>
        )}
        {(patient.status === 'Waiting' || patient.status === 'Calling') && (
          <button onClick={() => onSkip(patient.id)} title="Skip"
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
  const [queue, setQueue] = useState(makeQueue);
  const [showAddModal, setShowAddModal] = useState(false);
  const [search, setSearch] = useState('');
  const [filterDoctor, setFilterDoctor] = useState('All');
  const [filterStatus, setFilterStatus] = useState('Active'); // Active = Waiting+Calling+In Room
  const [ticker, setTicker] = useState(0); // forces re-render every second

  // Live clock tick
  useEffect(() => {
    const t = setInterval(() => setTicker((x) => x + 1), 1000);
    return () => clearInterval(t);
  }, []);

  const update = useCallback((id, patch) =>
    setQueue((q) => q.map((p) => p.id === id ? { ...p, ...patch } : p)),
  []);

  const handleCall = (id) => update(id, { status: 'Calling', calledAt: Date.now() });
  const handleInRoom = (id) => update(id, { status: 'In Room' });
  const handleComplete = (id) => update(id, { status: 'Completed' });
  const handleSkip = (id) => update(id, { status: 'Skipped' });
  const handleRequeue = (id) => update(id, { status: 'Waiting', addedAt: Date.now(), calledAt: undefined });

  const handleAddWalkIn = (data) => {
    const newP = {
      id: Date.now(),
      token: nextToken(),
      name: data.name,
      age: data.age,
      phone: data.phone,
      reason: data.reason,
      doctor: data.doctor,
      status: 'Waiting',
      addedAt: Date.now(),
    };
    setQueue((q) => [...q, newP]);
  };

  // Stats
  const waiting = queue.filter((p) => p.status === 'Waiting').length;
  const calling = queue.filter((p) => p.status === 'Calling').length;
  const inRoom = queue.filter((p) => p.status === 'In Room').length;
  const completed = queue.filter((p) => p.status === 'Completed').length;

  // Filter
  const STATUS_GROUPS = {
    Active: ['Waiting', 'Calling', 'In Room'],
    All: Object.keys(STATUS_META),
    Completed: ['Completed'],
    Skipped: ['Skipped'],
  };

  const filtered = queue.filter((p) => {
    const matchStatus = STATUS_GROUPS[filterStatus]?.includes(p.status) ?? true;
    const matchDoc = filterDoctor === 'All' || p.doctor === filterDoctor;
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.token.toLowerCase().includes(search.toLowerCase());
    return matchStatus && matchDoc && matchSearch;
  }).sort((a, b) => a.addedAt - b.addedAt);

  // Currently calling / in room — top highlight
  const activePatient = queue.find((p) => p.status === 'Calling') || queue.find((p) => p.status === 'In Room');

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
          background: activePatient.status === 'Calling'
            ? 'linear-gradient(135deg, #6366f1 0%, #818cf8 100%)'
            : 'linear-gradient(135deg, #10b981 0%, #34d399 100%)',
          borderRadius: '14px', padding: '18px 24px', color: '#fff',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div style={{ width: '52px', height: '52px', borderRadius: '12px', background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '16px', fontWeight: 900 }}>
              {activePatient.token}
            </div>
            <div>
              <p style={{ margin: 0, fontSize: '12px', opacity: 0.85 }}>
                {activePatient.status === 'Calling' ? '📢 NOW CALLING' : '🩺 IN CONSULTATION'}
              </p>
              <p style={{ margin: '3px 0 2px', fontSize: '20px', fontWeight: 800 }}>{activePatient.name}</p>
              <p style={{ margin: 0, fontSize: '12px', opacity: 0.85 }}>{activePatient.reason} · {activePatient.doctor}</p>
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <p style={{ margin: 0, fontSize: '11px', opacity: 0.75 }}>
              {activePatient.status === 'Calling' ? 'Called' : 'In room'} since
            </p>
            <p style={{ margin: 0, fontSize: '22px', fontWeight: 800 }}>
              {activePatient.calledAt ? elapsed(activePatient.calledAt) : '—'}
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

        {/* Doctor Filter */}
        <select value={filterDoctor} onChange={(e) => setFilterDoctor(e.target.value)}
          style={{ padding: '8px 14px', border: '1px solid var(--border)', borderRadius: '8px', background: 'var(--surface)', color: 'var(--text)', fontSize: '13px', cursor: 'pointer', outline: 'none' }}>
          <option value="All">All Doctors</option>
          {DOCTORS.map((d) => <option key={d}>{d}</option>)}
        </select>
      </div>

      {/* ── Queue List ─────────────────────────────────────────────────── */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {filtered.length === 0 ? (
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
            patient={p}
            ticker={ticker}
            onCall={handleCall}
            onInRoom={handleInRoom}
            onComplete={handleComplete}
            onSkip={handleSkip}
            onRequeue={handleRequeue}
          />
        ))}
      </div>

      {/* Legend */}
      <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', padding: '12px 16px', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '10px', fontSize: '12px', color: 'var(--text-secondary)' }}>
        <strong style={{ color: 'var(--text)' }}>Status Guide:</strong>
        {Object.entries(STATUS_META).map(([status, s]) => (
          <span key={status} style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
            <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: s.dot, display: 'inline-block' }} />
            {status}
          </span>
        ))}
        <span style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '4px' }}>
          <Clock size={12} /> Updates live every second
        </span>
      </div>

      {/* Walk-in Modal */}
      {showAddModal && (
        <AddWalkInModal onClose={() => setShowAddModal(false)} onAdd={handleAddWalkIn} />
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
