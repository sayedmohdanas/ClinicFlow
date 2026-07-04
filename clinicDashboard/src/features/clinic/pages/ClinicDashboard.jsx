import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  Users, UserPlus, Calendar, TrendingUp, Pill,
  Stethoscope, Clock, CheckCircle, XCircle, AlertCircle,
  ArrowRight, Activity, DollarSign, BarChart2, Bell,
  FlaskConical, Receipt, UserCog
} from 'lucide-react';

// ─── Mock Data ───────────────────────────────────────────────────────────────
const TODAY_APPOINTMENTS = [
  { id: 1, token: 'T-001', name: 'Rahul Sharma', age: 34, reason: 'Fever & Cold', doctor: 'Dr. Arjun', time: '09:00 AM', status: 'Completed' },
  { id: 2, token: 'T-002', name: 'Priya Singh', age: 28, reason: 'BP Check-up', doctor: 'Dr. Arjun', time: '09:20 AM', status: 'Completed' },
  { id: 3, token: 'T-003', name: 'Mohan Kumar', age: 52, reason: 'Diabetes Follow-up', doctor: 'Dr. Farida', time: '10:00 AM', status: 'In Progress' },
  { id: 4, token: 'T-004', name: 'Aisha Bano', age: 22, reason: 'Skin Allergy', doctor: 'Dr. Arjun', time: '10:30 AM', status: 'Waiting' },
  { id: 5, token: 'T-005', name: 'Suresh Patel', age: 45, reason: 'Back Pain', doctor: 'Dr. Farida', time: '11:00 AM', status: 'Waiting' },
  { id: 6, token: 'T-006', name: 'Neha Gupta', age: 31, reason: 'Thyroid Test', doctor: 'Dr. Arjun', time: '11:30 AM', status: 'Cancelled' },
];

const RECENT_ACTIVITY = [
  { icon: UserPlus, color: '#6366f1', bg: 'rgba(99,102,241,0.1)', text: 'New patient Rahul Sharma registered', time: '9 min ago' },
  { icon: Pill, color: '#10b981', bg: 'rgba(16,185,129,0.1)', text: 'Paracetamol 500mg dispensed to T-002', time: '23 min ago' },
  { icon: Receipt, color: '#f59e0b', bg: 'rgba(245,158,11,0.1)', text: 'Invoice #INV-0089 generated — ₹850', time: '35 min ago' },
  { icon: FlaskConical, color: '#3b82f6', bg: 'rgba(59,130,246,0.1)', text: 'Lab report ready for Mohan Kumar', time: '1 hr ago' },
  { icon: AlertCircle, color: '#ef4444', bg: 'rgba(239,68,68,0.1)', text: 'Medicine "Amoxicillin" stock low (12 left)', time: '2 hr ago' },
];

const STATUS_STYLE = {
  Completed:   { bg: '#dcfce7', color: '#16a34a' },
  'In Progress': { bg: 'rgba(99,102,241,0.1)', color: '#6366f1' },
  Waiting:     { bg: '#fef9c3', color: '#b45309' },
  Cancelled:   { bg: '#fee2e2', color: '#dc2626' },
};

const STATUS_ICON = {
  Completed:   CheckCircle,
  'In Progress': Activity,
  Waiting:     Clock,
  Cancelled:   XCircle,
};

// ─── Stat Card ───────────────────────────────────────────────────────────────
const StatCard = ({ icon: Icon, label, value, sub, color, bg, trend }) => (
  <div className="glass-card" style={{ padding: '20px 22px', display: 'flex', flexDirection: 'column', gap: '12px', position: 'relative', overflow: 'hidden' }}>
    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
      <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
        <Icon size={20} style={{ color }} />
      </div>
      {trend !== undefined && (
        <span style={{ fontSize: '11px', fontWeight: 700, color: trend >= 0 ? '#16a34a' : '#dc2626', background: trend >= 0 ? '#dcfce7' : '#fee2e2', padding: '2px 8px', borderRadius: '20px' }}>
          {trend >= 0 ? '↑' : '↓'} {Math.abs(trend)}%
        </span>
      )}
    </div>
    <div>
      <p style={{ margin: 0, fontSize: '28px', fontWeight: 800, color: 'var(--text)', lineHeight: 1 }}>{value}</p>
      <p style={{ margin: '4px 0 0', fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)' }}>{label}</p>
      {sub && <p style={{ margin: '2px 0 0', fontSize: '11px', color: 'var(--text-secondary)' }}>{sub}</p>}
    </div>
  </div>
);

// ─── Quick Action Button ─────────────────────────────────────────────────────
const QuickAction = ({ icon: Icon, label, color, bg, onClick }) => (
  <button onClick={onClick}
    style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', padding: '18px 12px', background: bg, border: `1px solid ${color}22`, borderRadius: '12px', cursor: 'pointer', transition: 'all 0.2s', flex: 1, minWidth: '90px' }}
    onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = `0 6px 20px ${color}22`; }}
    onMouseLeave={(e) => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = ''; }}>
    <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: `${color}18`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <Icon size={20} style={{ color }} />
    </div>
    <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text)', textAlign: 'center', lineHeight: 1.3 }}>{label}</span>
  </button>
);

// ─── Revenue Mini Chart (CSS bars) ───────────────────────────────────────────
const WEEK_REVENUE = [
  { day: 'Mon', amount: 3200 },
  { day: 'Tue', amount: 4100 },
  { day: 'Wed', amount: 2800 },
  { day: 'Thu', amount: 5600 },
  { day: 'Fri', amount: 4800 },
  { day: 'Sat', amount: 6200 },
  { day: 'Sun', amount: 1900 },
];
const maxRev = Math.max(...WEEK_REVENUE.map((r) => r.amount));

// ─── Main Dashboard ──────────────────────────────────────────────────────────
export const ClinicDashboard = () => {
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const [apptFilter, setApptFilter] = useState('All');

  const now = new Date();
  const greeting = now.getHours() < 12 ? 'Good Morning' : now.getHours() < 17 ? 'Good Afternoon' : 'Good Evening';
  const dateStr = now.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

  const filteredAppts = apptFilter === 'All'
    ? TODAY_APPOINTMENTS
    : TODAY_APPOINTMENTS.filter((a) => a.status === apptFilter);

  return (
    <div style={{ padding: '4px 0', display: 'flex', flexDirection: 'column', gap: '24px' }}>

      {/* ── Welcome Banner ─────────────────────────────────────────────── */}
      <div style={{
        background: 'linear-gradient(135deg, var(--primary) 0%, #818cf8 100%)',
        borderRadius: '16px', padding: '24px 28px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        color: '#fff', overflow: 'hidden', position: 'relative',
      }}>
        {/* decorative circles */}
        <div style={{ position: 'absolute', right: '-30px', top: '-30px', width: '150px', height: '150px', borderRadius: '50%', background: 'rgba(255,255,255,0.08)' }} />
        <div style={{ position: 'absolute', right: '80px', bottom: '-40px', width: '100px', height: '100px', borderRadius: '50%', background: 'rgba(255,255,255,0.06)' }} />
        <div>
          <p style={{ margin: 0, fontSize: '13px', opacity: 0.85 }}>{dateStr}</p>
          <h1 style={{ margin: '6px 0 4px', fontSize: '22px', fontWeight: 800 }}>
            {greeting}, {user?.name?.split(' ')[0] || 'Doctor'} 👋
          </h1>
          <p style={{ margin: 0, fontSize: '13px', opacity: 0.8 }}>
            You have <strong>{TODAY_APPOINTMENTS.filter((a) => a.status === 'Waiting').length} patients waiting</strong> and <strong>{TODAY_APPOINTMENTS.filter((a) => a.status === 'In Progress').length} in progress</strong> today.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '10px', flexShrink: 0, zIndex: 1 }}>
          <button onClick={() => navigate('/app/patients/add')}
            style={{ padding: '10px 18px', background: '#fff', color: 'var(--primary)', border: 'none', borderRadius: '10px', fontWeight: 700, cursor: 'pointer', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <UserPlus size={15} /> New Patient
          </button>
          <button onClick={() => navigate('/app/patients/queue')}
            style={{ padding: '10px 18px', background: 'rgba(255,255,255,0.15)', color: '#fff', border: '1px solid rgba(255,255,255,0.3)', borderRadius: '10px', fontWeight: 700, cursor: 'pointer', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Activity size={15} /> OPD Queue
          </button>
        </div>
      </div>

      {/* ── KPI Cards ──────────────────────────────────────────────────── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px' }}>
        <StatCard icon={Users} label="Total Patients Today" value="24" sub="6 completed · 2 in progress" color="#6366f1" bg="rgba(99,102,241,0.1)" trend={12} />
        <StatCard icon={DollarSign} label="Today's Revenue" value="₹8,450" sub="vs ₹6,200 yesterday" color="#10b981" bg="rgba(16,185,129,0.1)" trend={8} />
        <StatCard icon={Pill} label="Medicines Dispensed" value="37" sub="Across 18 prescriptions" color="#f59e0b" bg="rgba(245,158,11,0.1)" trend={5} />
        <StatCard icon={FlaskConical} label="Lab Tests Ordered" value="11" sub="4 reports pending" color="#3b82f6" bg="rgba(59,130,246,0.1)" trend={-3} />
      </div>

      {/* ── Middle Row: Quick Actions + Revenue Chart ───────────────────── */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.6fr', gap: '16px' }}>

        {/* Quick Actions */}
        <div className="glass-card" style={{ padding: '20px' }}>
          <h3 style={{ margin: '0 0 16px', fontSize: '14px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Activity size={15} style={{ color: 'var(--primary)' }} /> Quick Actions
          </h3>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
            <QuickAction icon={UserPlus} label="Add Patient" color="#6366f1" bg="rgba(99,102,241,0.05)" onClick={() => navigate('/app/patients/add')} />
            <QuickAction icon={Stethoscope} label="Prescription" color="#10b981" bg="rgba(16,185,129,0.05)" onClick={() => navigate('/app/medical/prescriptions')} />
            <QuickAction icon={Pill} label="Add Medicine" color="#f59e0b" bg="rgba(245,158,11,0.05)" onClick={() => navigate('/app/pharmacy/dispense')} />
            <QuickAction icon={FlaskConical} label="Lab Test" color="#3b82f6" bg="rgba(59,130,246,0.05)" onClick={() => navigate('/app/lab/tests')} />
            <QuickAction icon={Receipt} label="Invoice" color="#ec4899" bg="rgba(236,72,153,0.05)" onClick={() => navigate('/app/billing/invoices')} />
            <QuickAction icon={UserCog} label="Add Staff" color="#8b5cf6" bg="rgba(139,92,246,0.05)" onClick={() => navigate('/app/staff/add')} />
          </div>
        </div>

        {/* Weekly Revenue Chart */}
        <div className="glass-card" style={{ padding: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
            <h3 style={{ margin: 0, fontSize: '14px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <BarChart2 size={15} style={{ color: 'var(--primary)' }} /> Weekly Revenue
            </h3>
            <span style={{ fontSize: '11px', color: 'var(--text-secondary)', fontWeight: 500 }}>This Week</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: '8px', height: '100px' }}>
            {WEEK_REVENUE.map((r) => {
              const heightPct = (r.amount / maxRev) * 100;
              const isToday = r.day === ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][now.getDay()];
              return (
                <div key={r.day} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px', height: '100%', justifyContent: 'flex-end' }}>
                  <div style={{ width: '100%', borderRadius: '6px 6px 0 0', height: `${heightPct}%`, background: isToday ? 'var(--primary)' : 'var(--primary-glow)', transition: 'height 0.4s ease', position: 'relative' }}
                    title={`₹${r.amount.toLocaleString()}`} />
                  <span style={{ fontSize: '10px', color: isToday ? 'var(--primary)' : 'var(--text-secondary)', fontWeight: isToday ? 700 : 400 }}>{r.day}</span>
                </div>
              );
            })}
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '16px', paddingTop: '14px', borderTop: '1px solid var(--border)' }}>
            <div>
              <p style={{ margin: 0, fontSize: '11px', color: 'var(--text-secondary)' }}>Week Total</p>
              <p style={{ margin: 0, fontSize: '18px', fontWeight: 800 }}>₹{WEEK_REVENUE.reduce((s, r) => s + r.amount, 0).toLocaleString()}</p>
            </div>
            <div style={{ textAlign: 'right' }}>
              <p style={{ margin: 0, fontSize: '11px', color: 'var(--text-secondary)' }}>Avg/Day</p>
              <p style={{ margin: 0, fontSize: '18px', fontWeight: 800 }}>₹{Math.round(WEEK_REVENUE.reduce((s, r) => s + r.amount, 0) / 7).toLocaleString()}</p>
            </div>
          </div>
        </div>
      </div>

      {/* ── Bottom Row: Appointments + Recent Activity ──────────────────── */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.6fr 1fr', gap: '16px' }}>

        {/* Today's Appointments */}
        <div className="glass-card" style={{ padding: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
            <h3 style={{ margin: 0, fontSize: '14px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Calendar size={15} style={{ color: 'var(--primary)' }} /> Today's Appointments
            </h3>
            {/* Filter tabs */}
            <div style={{ display: 'flex', gap: '4px', background: 'var(--bg)', borderRadius: '8px', padding: '3px' }}>
              {['All', 'Waiting', 'In Progress', 'Completed'].map((f) => (
                <button key={f} onClick={() => setApptFilter(f)}
                  style={{ padding: '4px 10px', borderRadius: '6px', border: 'none', fontSize: '11px', fontWeight: 600, cursor: 'pointer', background: apptFilter === f ? 'var(--primary)' : 'transparent', color: apptFilter === f ? '#fff' : 'var(--text-secondary)', transition: 'all 0.2s' }}>
                  {f}
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
            {filteredAppts.length === 0 ? (
              <p style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '24px', fontSize: '13px' }}>No appointments in this category.</p>
            ) : filteredAppts.map((a) => {
              const s = STATUS_STYLE[a.status] || {};
              const SIcon = STATUS_ICON[a.status] || Clock;
              return (
                <div key={a.id}
                  style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '10px 12px', borderRadius: '10px', transition: 'background 0.15s', cursor: 'default' }}
                  onMouseEnter={(e) => e.currentTarget.style.background = 'var(--bg)'}
                  onMouseLeave={(e) => e.currentTarget.style.background = ''}>
                  {/* Token */}
                  <div style={{ width: '36px', height: '36px', borderRadius: '8px', background: 'var(--primary-glow)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '10px', fontWeight: 800, color: 'var(--primary)', flexShrink: 0 }}>
                    {a.token.split('-')[1]}
                  </div>
                  {/* Info */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ margin: 0, fontSize: '13px', fontWeight: 700, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{a.name}</p>
                    <p style={{ margin: 0, fontSize: '11px', color: 'var(--text-secondary)' }}>{a.reason} · {a.doctor}</p>
                  </div>
                  {/* Time */}
                  <span style={{ fontSize: '11px', color: 'var(--text-secondary)', flexShrink: 0 }}>{a.time}</span>
                  {/* Status pill */}
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', padding: '3px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: 700, background: s.bg, color: s.color, flexShrink: 0 }}>
                    <SIcon size={11} />
                    {a.status}
                  </span>
                </div>
              );
            })}
          </div>

          <button onClick={() => navigate('/app/patients/queue')}
            style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '14px', background: 'transparent', border: 'none', color: 'var(--primary)', fontWeight: 600, cursor: 'pointer', fontSize: '13px' }}>
            View Full OPD Queue <ArrowRight size={14} />
          </button>
        </div>

        {/* Recent Activity */}
        <div className="glass-card" style={{ padding: '20px' }}>
          <h3 style={{ margin: '0 0 16px', fontSize: '14px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Bell size={15} style={{ color: 'var(--primary)' }} /> Recent Activity
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
            {RECENT_ACTIVITY.map((a, i) => (
              <div key={i}
                style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', padding: '10px 8px', borderRadius: '10px', transition: 'background 0.15s' }}
                onMouseEnter={(e) => e.currentTarget.style.background = 'var(--bg)'}
                onMouseLeave={(e) => e.currentTarget.style.background = ''}>
                <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: a.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: '1px' }}>
                  <a.icon size={15} style={{ color: a.color }} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ margin: 0, fontSize: '12.5px', color: 'var(--text)', lineHeight: 1.4 }}>{a.text}</p>
                  <p style={{ margin: '3px 0 0', fontSize: '11px', color: 'var(--text-secondary)' }}>{a.time}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ClinicDashboard;
