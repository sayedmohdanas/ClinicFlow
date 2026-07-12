import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  User, Phone, MapPin, Droplets, HeartPulse, Activity,
  CalendarClock, Pill, FileText, Settings, ArrowLeft,
  AlertCircle, Download, Eye, Plus, Trash2, File
} from 'lucide-react';
import { useGetPatientByIdQuery, useUpdatePatientMutation } from '../../../services/patientApi';
import { useGetDocumentsQuery, useDeleteDocumentMutation } from '../../../services/documentApi';
import UploadDocumentModal from './../components/UploadDocumentModal';

// ─── Shared Styles ─────────────────────────────────────────────────────────────
const cardStyle = {
  background: 'var(--surface)', border: '1px solid var(--border)',
  borderRadius: '12px', padding: '20px', marginBottom: '20px'
};

const inputStyle = {
  width: '100%', padding: '10px 12px', borderRadius: '8px',
  border: '1.5px solid var(--border)', background: 'var(--bg)',
  color: 'var(--text)', fontSize: '13px', outline: 'none', boxSizing: 'border-box'
};

const labelStyle = {
  fontSize: '11px', fontWeight: 600, color: 'var(--text-secondary)',
  marginBottom: '4px', display: 'block', textTransform: 'uppercase'
};

// ─── Modal for Editing Administrative Details ──────────────────────────────────
const EditProfileModal = ({ patient, onClose, onSave }) => {
  const [form, setForm] = useState({
    address: patient.address || '',
    aadhaar: patient.aadhaar || '',
    guardian_name: patient.guardian_name || '',
    guardian_relation: patient.guardian_relation || '',
    guardian_phone: patient.guardian_phone || '',
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(form);
  };

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }}>
      <div style={{ background: 'var(--surface)', padding: '24px', borderRadius: '16px', width: '500px', border: '1px solid var(--border)' }}>
        <h3 style={{ margin: '0 0 20px', fontSize: '18px' }}>Complete Patient Profile</h3>
        <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
          <div style={{ gridColumn: 'span 2' }}>
            <label style={labelStyle}>Address</label>
            <input style={inputStyle} value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} />
          </div>
          <div style={{ gridColumn: 'span 2' }}>
            <label style={labelStyle}>Aadhaar Number</label>
            <input style={inputStyle} value={form.aadhaar} onChange={e => setForm({ ...form, aadhaar: e.target.value })} />
          </div>
          <div style={{ gridColumn: 'span 2' }}><hr style={{ border: 0, borderTop: '1px solid var(--border)' }}/></div>
          <div>
            <label style={labelStyle}>Guardian Name</label>
            <input style={inputStyle} value={form.guardian_name} onChange={e => setForm({ ...form, guardian_name: e.target.value })} />
          </div>
          <div>
            <label style={labelStyle}>Relation</label>
            <input style={inputStyle} value={form.guardian_relation} onChange={e => setForm({ ...form, guardian_relation: e.target.value })} />
          </div>
          <div style={{ gridColumn: 'span 2' }}>
            <label style={labelStyle}>Guardian Phone</label>
            <input style={inputStyle} value={form.guardian_phone} onChange={e => setForm({ ...form, guardian_phone: e.target.value })} />
          </div>
          
          <div style={{ gridColumn: 'span 2', display: 'flex', gap: '12px', marginTop: '12px' }}>
            <button type="button" onClick={onClose} style={{ flex: 1, padding: '10px', background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: '8px', cursor: 'pointer', color: 'var(--text)' }}>Cancel</button>
            <button type="submit" style={{ flex: 1, padding: '10px', background: 'var(--primary)', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 600, cursor: 'pointer' }}>Save Profile</button>
          </div>
        </form>
      </div>
    </div>
  );
};

// ─── Medical Summary Tab (Editable) ──────────────────────────────────────────
const MedicalSummaryTab = ({ patient, onSave }) => {
  const summary = patient.medical_summary || {};
  const [form, setForm] = useState({
    blood_group: summary.blood_group || '',
    chronic_conditions: (summary.chronic_conditions || []).join(', '),
    drug_allergies: (summary.drug_allergies || []).join(', '),
    food_allergies: (summary.food_allergies || []).join(', '),
    past_surgeries: summary.past_surgeries || '',
    family_history: summary.family_history || '',
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({
      medical_summary: {
        blood_group: form.blood_group,
        chronic_conditions: form.chronic_conditions.split(',').map(s => s.trim()).filter(Boolean),
        drug_allergies: form.drug_allergies.split(',').map(s => s.trim()).filter(Boolean),
        food_allergies: form.food_allergies.split(',').map(s => s.trim()).filter(Boolean),
        past_surgeries: form.past_surgeries,
        family_history: form.family_history,
      }
    });
  };

  return (
    <form onSubmit={handleSubmit} style={cardStyle}>
      <h3 style={{ margin: '0 0 20px', fontSize: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <HeartPulse size={18} style={{ color: 'var(--primary)' }} /> Clinical Summary
      </h3>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
        <div>
          <label style={labelStyle}>Blood Group</label>
          <select style={{ ...inputStyle, cursor: 'pointer' }} value={form.blood_group} onChange={e => setForm({ ...form, blood_group: e.target.value })}>
            <option value="">Select...</option>
            {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(b => <option key={b}>{b}</option>)}
          </select>
        </div>
        <div>
          <label style={labelStyle}>Drug Allergies (Comma separated)</label>
          <input style={inputStyle} value={form.drug_allergies} onChange={e => setForm({ ...form, drug_allergies: e.target.value })} placeholder="e.g. Penicillin" />
        </div>
        <div>
          <label style={labelStyle}>Food Allergies (Comma separated)</label>
          <input style={inputStyle} value={form.food_allergies} onChange={e => setForm({ ...form, food_allergies: e.target.value })} placeholder="e.g. Peanuts" />
        </div>
        <div>
          <label style={labelStyle}>Chronic Conditions (Comma separated)</label>
          <input style={inputStyle} value={form.chronic_conditions} onChange={e => setForm({ ...form, chronic_conditions: e.target.value })} placeholder="e.g. Diabetes, Hypertension" />
        </div>
        <div style={{ gridColumn: 'span 2' }}>
          <label style={labelStyle}>Past Surgeries</label>
          <input style={inputStyle} value={form.past_surgeries} onChange={e => setForm({ ...form, past_surgeries: e.target.value })} />
        </div>
        <div style={{ gridColumn: 'span 2' }}>
          <label style={labelStyle}>Family History</label>
          <input style={inputStyle} value={form.family_history} onChange={e => setForm({ ...form, family_history: e.target.value })} />
        </div>
      </div>
      <div style={{ marginTop: '20px', display: 'flex', justifyContent: 'flex-end' }}>
        <button type="submit" style={{ padding: '10px 20px', background: 'var(--primary)', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 600, cursor: 'pointer' }}>
          Update Medical Summary
        </button>
      </div>
    </form>
  );
};

// ─── Lab & Reports Tab ────────────────────────────────────────────────────────
const LabReportsTab = ({ patientId }) => {
  const [isUploadModalOpen, setUploadModalOpen] = useState(false);
  const { data: documentsData, isLoading } = useGetDocumentsQuery({ patient_id: patientId });
  const [deleteDocument] = useDeleteDocumentMutation();

  const documents = documentsData?.data || [];

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this report?")) {
      try {
        await deleteDocument(id).unwrap();
      } catch (err) {
        alert("Failed to delete document.");
      }
    }
  };

  const getBackendUrl = (url) => {
    const baseUrl = process.env.REACT_APP_API_URL?.replace('/api/v1', '') || 'http://localhost:5000';
    return `${baseUrl}${url}`;
  };

  return (
    <div style={cardStyle}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h3 style={{ margin: 0, fontSize: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <FileText size={18} style={{ color: 'var(--primary)' }} /> Lab & Reports
        </h3>
        <button className="cf-btn cf-btn-primary" onClick={() => setUploadModalOpen(true)} style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', padding: '6px 12px' }}>
          <Plus size={14} /> Upload Report
        </button>
      </div>

      {isLoading ? (
        <p style={{ color: 'var(--text-secondary)' }}>Loading reports...</p>
      ) : documents.length === 0 ? (
        <p style={{ color: 'var(--text-secondary)' }}>No reports uploaded for this patient.</p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {documents.map(doc => (
            <div key={doc.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', background: 'var(--bg)', borderRadius: '8px', border: '1px solid var(--border)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ width: '36px', height: '36px', borderRadius: '8px', background: 'rgba(59,130,246,0.1)', color: '#3b82f6', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <File size={16} />
                </div>
                <div>
                  <h4 style={{ margin: '0 0 2px 0', fontSize: '14px', fontWeight: 600 }}>{doc.document_name}</h4>
                  <p style={{ margin: 0, fontSize: '12px', color: 'var(--text-secondary)' }}>
                    {doc.document_type} &bull; {new Date(doc.document_date || doc.created_at).toLocaleDateString()}
                  </p>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                <a href={getBackendUrl(doc.file_url)} target="_blank" rel="noopener noreferrer" className="btn-icon" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
                  <Eye size={14} />
                </a>
                <a href={getBackendUrl(doc.file_url)} download={doc.file_name} className="btn-icon" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
                  <Download size={14} />
                </a>
                <button onClick={() => handleDelete(doc.id)} className="btn-icon" style={{ background: '#fee2e2', color: '#dc2626', border: '1px solid #fca5a5' }}>
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <UploadDocumentModal 
        isOpen={isUploadModalOpen} 
        onClose={() => setUploadModalOpen(false)} 
        defaultPatientId={patientId} 
      />
    </div>
  );
};

// ─── Main Page ────────────────────────────────────────────────────────────────
export const PatientProfilePage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('summary');
  const [isEditingProfile, setIsEditingProfile] = useState(false);

  const { data: response, isLoading } = useGetPatientByIdQuery(id);
  const [updatePatient] = useUpdatePatientMutation();

  const patient = response?.data;

  if (isLoading) return <div style={{ padding: '20px' }}>Loading Patient Profile...</div>;
  if (!patient) return <div style={{ padding: '20px' }}>Patient not found.</div>;

  const summary = patient.medical_summary || {};
  const hasAlerts = (summary.drug_allergies?.length > 0) || (summary.chronic_conditions?.length > 0);

  const handleUpdate = async (payload) => {
    try {
      await updatePatient({ id, ...payload }).unwrap();
      setIsEditingProfile(false);
    } catch (err) {
      console.error(err);
      alert('Failed to update patient');
    }
  };

  return (
    <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '10px' }}>
      {/* Back Button */}
      <button onClick={() => navigate(-1)} style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '20px', fontSize: '13px' }}>
        <ArrowLeft size={14} /> Back
      </button>

      {/* Sticky Header / Overview */}
      <div style={{ ...cardStyle, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', position: 'sticky', top: '10px', zIndex: 10 }}>
        <div style={{ display: 'flex', gap: '20px' }}>
          <div style={{ width: '80px', height: '80px', borderRadius: '16px', background: 'var(--primary-glow)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <User size={36} style={{ color: 'var(--primary)' }} />
          </div>
          <div>
            <h1 style={{ margin: '0 0 4px', fontSize: '24px', fontWeight: 800 }}>{patient.name}</h1>
            <div style={{ display: 'flex', gap: '16px', fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '12px' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><Phone size={14}/> {patient.phone}</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><strong>ID:</strong> {patient.patient_code}</span>
              <span><strong>Gender:</strong> {patient.gender}</span>
              <span><strong>Age:</strong> {patient.date_of_birth ? new Date().getFullYear() - new Date(patient.date_of_birth).getFullYear() : '—'}</span>
            </div>
            {hasAlerts && (
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {summary.drug_allergies?.map(a => <span key={a} style={{ background: '#fee2e2', color: '#dc2626', padding: '4px 10px', borderRadius: '6px', fontSize: '11px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '4px' }}><AlertCircle size={12}/> Allergic: {a}</span>)}
                {summary.chronic_conditions?.map(c => <span key={c} style={{ background: '#fef3c7', color: '#b45309', padding: '4px 10px', borderRadius: '6px', fontSize: '11px', fontWeight: 700 }}>{c}</span>)}
              </div>
            )}
          </div>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button onClick={() => setIsEditingProfile(true)} style={{ padding: '8px 16px', background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: '8px', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: 'var(--text)' }}>
            <Settings size={14}/> Edit Details
          </button>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div style={{ display: 'flex', gap: '24px', borderBottom: '2px solid var(--border)', marginBottom: '24px' }}>
        {[
          { id: 'summary', label: 'Medical Summary', icon: HeartPulse },
          { id: 'visits', label: 'Visits & Timeline', icon: Activity },
          { id: 'appointments', label: 'Appointments', icon: CalendarClock },
          { id: 'prescriptions', label: 'Prescriptions', icon: Pill },
          { id: 'labs', label: 'Lab & Reports', icon: FileText },
        ].map(t => (
          <button key={t.id} onClick={() => setActiveTab(t.id)}
            style={{ 
              background: 'none', border: 'none', padding: '12px 0', cursor: 'pointer',
              fontSize: '14px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px',
              color: activeTab === t.id ? 'var(--primary)' : 'var(--text-secondary)',
              borderBottom: activeTab === t.id ? '2px solid var(--primary)' : '2px solid transparent',
              marginBottom: '-2px'
            }}>
            <t.icon size={16} /> {t.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div>
        {activeTab === 'summary' && <MedicalSummaryTab patient={patient} onSave={handleUpdate} />}
        {activeTab === 'visits' && <div style={cardStyle}><p style={{ color: 'var(--text-secondary)' }}>Visits timeline will appear here.</p></div>}
        {activeTab === 'appointments' && <div style={cardStyle}><p style={{ color: 'var(--text-secondary)' }}>Upcoming and past appointments will appear here.</p></div>}
        {activeTab === 'prescriptions' && <div style={cardStyle}><p style={{ color: 'var(--text-secondary)' }}>Prescription history will appear here.</p></div>}
        {activeTab === 'labs' && <LabReportsTab patientId={id} />}
      </div>

      {isEditingProfile && (
        <EditProfileModal patient={patient} onClose={() => setIsEditingProfile(false)} onSave={handleUpdate} />
      )}
    </div>
  );
};
