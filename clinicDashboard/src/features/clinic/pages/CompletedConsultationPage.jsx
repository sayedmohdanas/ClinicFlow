import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useGetConsultationWorkspaceQuery } from '../../../services/visitApi';
import { ArrowLeft, Printer, Download, Clock, User, Activity, HeartPulse, FileText, CalendarCheck, Stethoscope } from 'lucide-react';
import './ConsultationWorkspace.css';

const CompletedConsultationPage = () => {
  const { visitId } = useParams();
  const navigate = useNavigate();
  const { data: workspaceData, isLoading, isError } = useGetConsultationWorkspaceQuery(visitId);

  const [expandedDate, setExpandedDate] = useState(null);

  if (isLoading) return <div className="p-8 text-center text-gray-500">Loading consultation details...</div>;
  if (isError || !workspaceData) return <div className="p-8 text-center text-red-500">Error loading consultation data.</div>;

  const { currentVisit, previousVisits, vitalsHistory } = workspaceData.data;
  const { patient, vitals = [], prescriptions = [], lab_tests = [], procedures = [] } = currentVisit;

  // Group vitals history by date
  const vitalsByDate = {};
  if (vitalsHistory) {
    Object.entries(vitalsHistory).forEach(([vitalName, readings]) => {
      if (Array.isArray(readings)) {
        readings.forEach(r => {
          if (!vitalsByDate[r.date]) vitalsByDate[r.date] = [];
          vitalsByDate[r.date].push({ name: vitalName, value: r.value, unit: r.unit });
        });
      }
    });
  }
  const sortedDates = Object.keys(vitalsByDate).sort((a, b) => new Date(b) - new Date(a));

  return (
    <div className="workspace-container">
      {/* LEFT PANEL: Patient Context (Same as Workspace) */}
      <div className="workspace-left-panel">
        <div className="patient-snapshot-card">
          <div className="patient-snapshot-header">
            <div>
              <h2 className="patient-name">{patient?.name}</h2>
              <p className="patient-meta">
                {patient?.gender}, {patient?.age ? `${patient.age} Yrs` : 'N/A'} &bull; {patient?.phone}
              </p>
            </div>
          </div>
          <div className="alert-badges">
            {patient?.medical_summary?.drug_allergies?.map((a, i) => (
              <span key={i} className="badge-alert badge-red">🔴 {a} Allergy</span>
            ))}
            {patient?.medical_summary?.chronic_conditions?.map((c, i) => (
              <span key={i} className="badge-alert badge-orange">🟠 {c}</span>
            ))}
          </div>
        </div>

        <div className="snapshot-card">
          <h3 className="snapshot-card-title"><Activity size={14} /> Dynamic Health Snapshot</h3>
          {sortedDates.length === 0 ? (
            <p className="text-sm text-gray-500">No past vital records.</p>
          ) : (
            <div className="vitals-timeline">
              {sortedDates.map(date => {
                const dateObj = new Date(date);
                const isExpanded = expandedDate === date;
                const vs = vitalsByDate[date];
                return (
                  <div key={date} className="vital-date-card" onClick={() => setExpandedDate(isExpanded ? null : date)}>
                    <div className="vital-date-header">
                      <div className="date-badge">
                        <span className="day">{dateObj.getDate()}</span>
                        <span className="month">{dateObj.toLocaleString('en-US', { month: 'short' })}</span>
                      </div>
                      <div className="summary-pills">
                        <span className="pill">{vs.length} Recorded</span>
                      </div>
                    </div>
                    {isExpanded && (
                      <div className="vital-date-details">
                        {vs.map((v, i) => (
                          <div key={i} className="vital-detail-item">
                            <span className="vital-label">{v.name}</span>
                            <span className="vital-value">{v.value} <small>{v.unit}</small></span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* RIGHT PANEL: Read-Only Consultation Record */}
      <div className="workspace-right-panel" style={{ display: 'flex', flexDirection: 'column' }}>
        
        {/* Header Action Bar */}
        <div style={{ padding: '16px 24px', background: 'var(--surface)', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <button onClick={() => navigate(-1)} className="btn-icon" style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'var(--bg-color)', border: '1px solid var(--border)' }}>
              <ArrowLeft size={18} />
            </button>
            <div>
              <h1 style={{ fontSize: '20px', fontWeight: 600, margin: 0, display: 'flex', alignItems: 'center', gap: '10px' }}>
                Consultation Record
                <span style={{ fontSize: '12px', padding: '4px 10px', background: 'rgba(16,185,129,0.1)', color: '#10b981', borderRadius: '12px', fontWeight: 700 }}>COMPLETED</span>
              </h1>
              <p style={{ fontSize: '13px', color: 'var(--text-secondary)', margin: '4px 0 0 0' }}>
                Visit ID: {currentVisit?.visit_number} &bull; {new Date(currentVisit?.visit_date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
              </p>
            </div>
          </div>
          
          <div style={{ display: 'flex', gap: '10px' }}>
            <button className="btn-secondary" onClick={() => alert('Printing coming soon')} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Printer size={16} /> Print Prescription
            </button>
            <button className="btn-secondary" onClick={() => alert('PDF coming soon')} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Download size={16} /> Download PDF
            </button>
          </div>
        </div>

        {/* Read-Only Content */}
        <div className="consultation-form" style={{ padding: '24px', overflowY: 'auto', flex: 1 }}>
          
          {/* Vitals Recorded */}
          <div className="form-section">
            <h3 className="section-title">Recorded Vitals</h3>
            {vitals.length === 0 ? (
              <p style={{ color: 'var(--text-secondary)', fontSize: '14px', fontStyle: 'italic' }}>No vitals recorded for this visit.</p>
            ) : (
              <div className="vitals-chips">
                {vitals.map(v => (
                  <div key={v.vital_type_id} className="vital-chip">
                    <span className="vital-label">{v.vital_type?.name}</span>
                    <span className="vital-val">{v.value} {v.unit}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Clinical Notes & Diagnosis */}
          <div className="form-section" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', border: 'none', padding: 0 }}>
            <div>
              <h3 className="section-title" style={{ padding: '16px 20px 8px 20px' }}>Chief Complaint</h3>
              <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '12px', padding: '16px 20px', minHeight: '100px' }}>
                <p style={{ fontSize: '14px', whiteSpace: 'pre-wrap', margin: 0, color: currentVisit.chief_complaint ? 'var(--text)' : 'var(--text-secondary)' }}>
                  {currentVisit.chief_complaint || <span style={{ fontStyle: 'italic' }}>None provided</span>}
                </p>
              </div>
            </div>
            <div>
              <h3 className="section-title" style={{ padding: '16px 20px 8px 20px' }}>Diagnosis</h3>
              <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '12px', padding: '16px 20px', minHeight: '100px' }}>
                <p style={{ fontSize: '14px', whiteSpace: 'pre-wrap', margin: 0, color: currentVisit.diagnosis ? 'var(--text)' : 'var(--text-secondary)' }}>
                  {currentVisit.diagnosis || <span style={{ fontStyle: 'italic' }}>None provided</span>}
                </p>
              </div>
            </div>
          </div>

          {/* Prescription */}
          <div className="form-section" style={{ marginTop: '24px' }}>
            <h3 className="section-title">Prescription</h3>
            {prescriptions.length === 0 ? (
              <p style={{ color: 'var(--text-secondary)', fontSize: '14px', fontStyle: 'italic' }}>No medicines prescribed.</p>
            ) : (
              <div className="prescribed-list">
                {prescriptions.map((p, index) => (
                  <div key={index} className="prescribed-item" style={{ background: 'var(--surface)', border: '1px solid var(--border)', padding: '16px', borderRadius: '12px', marginBottom: '12px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                      <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'rgba(99,102,241,0.1)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <PillIcon />
                      </div>
                      <h4 style={{ margin: 0, fontSize: '16px', fontWeight: 600 }}>{p.medicine?.name}</h4>
                      <span style={{ marginLeft: 'auto', background: 'var(--bg-color)', padding: '4px 10px', borderRadius: '20px', fontSize: '12px', fontWeight: 600, border: '1px solid var(--border)' }}>
                        Qty: {p.quantity}
                      </span>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginLeft: '44px', marginTop: '12px' }}>
                      <div>
                        <p style={{ fontSize: '12px', color: 'var(--text-secondary)', margin: '0 0 4px 0' }}>Dosage & Frequency</p>
                        <p style={{ fontSize: '14px', fontWeight: 500, margin: 0 }}>{p.dosage}</p>
                      </div>
                      <div>
                        <p style={{ fontSize: '12px', color: 'var(--text-secondary)', margin: '0 0 4px 0' }}>Duration</p>
                        <p style={{ fontSize: '14px', fontWeight: 500, margin: 0 }}>{p.duration}</p>
                      </div>
                    </div>
                    {p.instructions && (
                      <div style={{ marginLeft: '44px', marginTop: '12px', background: 'var(--bg-color)', padding: '10px 14px', borderRadius: '8px', borderLeft: '3px solid var(--primary)' }}>
                        <p style={{ fontSize: '13px', margin: 0, color: 'var(--text-secondary)' }}>
                          <strong style={{ color: 'var(--text)' }}>Instructions:</strong> {p.instructions}
                        </p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Follow up & Additional Notes */}
          <div className="form-section">
            <h3 className="section-title">Follow-up & Additional Notes</h3>
            <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '12px', padding: '20px' }}>
              <div style={{ display: 'flex', gap: '30px' }}>
                <div>
                  <p style={{ fontSize: '12px', color: 'var(--text-secondary)', margin: '0 0 6px 0' }}>Follow-up Date</p>
                  <p style={{ fontSize: '15px', fontWeight: 600, margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <CalendarCheck size={16} style={{ color: 'var(--primary)' }} />
                    {currentVisit.follow_up_date ? new Date(currentVisit.follow_up_date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : 'No follow-up scheduled'}
                  </p>
                </div>
                <div style={{ flex: 1 }}>
                  <p style={{ fontSize: '12px', color: 'var(--text-secondary)', margin: '0 0 6px 0' }}>Additional Notes</p>
                  <p style={{ fontSize: '14px', whiteSpace: 'pre-wrap', margin: 0, color: currentVisit.clinical_notes ? 'var(--text)' : 'var(--text-secondary)' }}>
                    {currentVisit.clinical_notes || 'None'}
                  </p>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

// Quick missing icon component
const PillIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z"/>
    <path d="m8.5 8.5 7 7"/>
  </svg>
);

export default CompletedConsultationPage;
