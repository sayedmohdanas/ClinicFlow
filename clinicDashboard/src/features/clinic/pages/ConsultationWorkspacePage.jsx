import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  useGetConsultationWorkspaceQuery,
  useSaveConsultationDraftMutation,
  useCompleteConsultationMutation
} from '../../../services/visitApi';
import { FileText } from 'lucide-react';
import PatientReportsDrawer from '../components/PatientReportsDrawer';
import './ConsultationWorkspace.css';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }
  componentDidCatch(error, errorInfo) {
    this.setState({ errorInfo });
    console.error("ErrorBoundary caught an error", error, errorInfo);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: '20px', background: '#fee2e2', color: '#991b1b', borderRadius: '8px', margin: '20px' }}>
          <h2>Something went wrong in the Workspace.</h2>
          <details style={{ whiteSpace: 'pre-wrap', marginTop: '10px' }}>
            <summary>Click for error details</summary>
            {this.state.error && this.state.error.toString()}
            <br />
            {this.state.errorInfo && this.state.errorInfo.componentStack}
          </details>
        </div>
      );
    }
    return this.props.children;
  }
}

const ConsultationWorkspacePage = () => {
  const { visitId } = useParams();
  const navigate = useNavigate();

  const { data: workspaceData, isLoading, isError, refetch } = useGetConsultationWorkspaceQuery(visitId);
  const [saveDraft, { isLoading: isSaving }] = useSaveConsultationDraftMutation();
  const [completeVisit, { isLoading: isCompleting }] = useCompleteConsultationMutation();

  // Form State
  const [formData, setFormData] = useState({
    chief_complaint: '',
    diagnosis: '',
    clinical_notes: '',
    follow_up_date: '',
    follow_up_notes: '',
    vitals: [],
    prescriptions: [],
    lab_tests: [],
    procedures: [],
    generate_invoice: false
  });

  const [showVitalsForm, setShowVitalsForm] = useState(false);
  const [isReportsDrawerOpen, setReportsDrawerOpen] = useState(false);

  // Local state for builders
  const [currentVital, setCurrentVital] = useState({ vital_type_id: '', value: '' });
  const [quickVitals, setQuickVitals] = useState({ BP: '', Pulse: '', Weight: '', SpO2: '', Temperature: '' });
  const [currentMedicine, setCurrentMedicine] = useState({ medicine_id: '', dosage: '', duration: '', instructions: '', quantity: 1, doses: [] });
  const [currentLab, setCurrentLab] = useState({ lab_test_id: '', remarks: '', processing_type: 'INTERNAL' });
  const [currentProc, setCurrentProc] = useState({ procedure_id: '', remarks: '' });
  const [expandedDate, setExpandedDate] = useState(null);

  useEffect(() => {
    if (workspaceData?.data?.currentVisit) {
      const v = workspaceData.data.currentVisit;
      setFormData(prev => ({
        ...prev,
        chief_complaint: v.chief_complaint || '',
        diagnosis: v.diagnosis || '',
        clinical_notes: v.clinical_notes || '',
        follow_up_date: v.follow_up_date || '',
        follow_up_notes: v.follow_up_notes || '',
        vitals: v.vitals?.map(vit => ({ vital_type_id: vit.vital_type_id, value: vit.value, unit: vit.unit })) || [],
        prescriptions: v.prescriptions?.map(p => ({
          medicine_id: p.medicine_id,
          dosage: p.dosage, frequency: p.frequency, duration: p.duration,
          instructions: p.instructions, quantity: p.quantity
        })) || [],
        lab_tests: v.lab_tests?.map(l => ({ lab_test_id: l.lab_test_id, remarks: l.remarks })) || [],
        procedures: v.procedures?.map(p => ({ procedure_id: p.procedure_id, remarks: p.remarks })) || []
      }));

      // Auto-expand vitals form if receptionist recorded vitals
      if (v.vitals && v.vitals.length > 0) {
        setShowVitalsForm(true);
      }
    }
  }, [workspaceData]);

  if (isLoading) return <div className="p-8 text-center text-gray-500">Loading consultation workspace...</div>;
  if (isError || !workspaceData) return <div className="p-8 text-center text-red-500">Error loading workspace data.</div>;

  const { currentVisit, previousVisits, vitalsHistory, previousDiagnoses, currentMedicines, masterData } = workspaceData.data;

  // Architectural Enforcement: Never allow editing a completed visit in the Active Workspace
  if (currentVisit.status === 'COMPLETED') {
    return (
      <div className="p-8 text-center" style={{ marginTop: '100px' }}>
        <h2 style={{ color: 'var(--text)', fontSize: '24px', marginBottom: '10px' }}>Access Denied</h2>
        <p style={{ color: 'var(--text-secondary)' }}>This consultation is already completed. It cannot be modified.</p>
        <button className="btn-primary" onClick={() => navigate(`/app/medical/consultations/${visitId}`)} style={{ marginTop: '20px' }}>
          View Consultation Record
        </button>
      </div>
    );
  }

  const { patient } = currentVisit;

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

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleAddMedicine = () => {
    if (!currentMedicine.medicine_id) return alert("Select a medicine");

    let m = 0, a = 0, n = 0;
    let doseInstructionsArray = [];

    if (currentMedicine.doses && currentMedicine.doses.length > 0) {
      currentMedicine.doses.forEach(d => {
        const t = d.time.toLowerCase();
        if (t.includes('morning')) m = 1;
        if (t.includes('afternoon') || t.includes('noon')) a = 1;
        if (t.includes('night') || t.includes('evening')) n = 1;

        let instructionText = d.time;
        if (d.instruction) instructionText += `: ${d.instruction}`;
        doseInstructionsArray.push(instructionText);
      });
    }

    let finalFrequency = (m || a || n) ? `${m}-${a}-${n}` : '';
    if (currentMedicine.doses && currentMedicine.doses.length > 0 && finalFrequency === '') {
      finalFrequency = "Custom";
    }

    let finalInstructions = doseInstructionsArray.join(' | ');
    if (currentMedicine.instructions) {
      finalInstructions = finalInstructions ? `${finalInstructions} (${currentMedicine.instructions})` : currentMedicine.instructions;
    }

    setFormData(prev => ({
      ...prev, prescriptions: [...prev.prescriptions, {
        medicine_id: currentMedicine.medicine_id,
        dosage: currentMedicine.dosage,
        frequency: finalFrequency,
        duration: currentMedicine.duration,
        instructions: finalInstructions,
        quantity: currentMedicine.quantity
      }]
    }));

    setCurrentMedicine({ medicine_id: '', dosage: '', duration: '', instructions: '', quantity: 1, doses: [] });
  };

  const removeMedicine = (index) => {
    setFormData(prev => ({ ...prev, prescriptions: prev.prescriptions.filter((_, i) => i !== index) }));
  };

  const handleAddLab = () => {
    if (!currentLab.lab_test_id) return alert("Select a lab test");
    setFormData(prev => ({
      ...prev,
      lab_tests: [...prev.lab_tests, {
        lab_test_id: currentLab.lab_test_id,
        remarks: currentLab.remarks,
        processing_type: currentLab.processing_type
      }]
    }));
    setCurrentLab({ lab_test_id: '', remarks: '', processing_type: 'INTERNAL' });
  };

  const removeLab = (index) => {
    setFormData(prev => ({ ...prev, lab_tests: prev.lab_tests.filter((_, i) => i !== index) }));
  };

  const handleAddVital = () => {
    if (!currentVital.vital_type_id || !currentVital.value) return alert("Enter vital details");
    const vType = masterData.vitals.find(v => v.id.toString() === currentVital.vital_type_id.toString());
    setFormData(prev => {
      const filtered = prev.vitals.filter(v => v.vital_type_id.toString() !== currentVital.vital_type_id.toString());
      return { ...prev, vitals: [...filtered, { vital_type_id: currentVital.vital_type_id, value: currentVital.value, unit: vType?.unit || '' }] };
    });
    setCurrentVital({ vital_type_id: '', value: '' });
  };

  const handleRecordQuickVitals = () => {
    const newVitals = [];
    const mappings = {
      BP: "Blood Pressure",
      Pulse: "Pulse",
      Weight: "Weight",
      SpO2: "SpO2",
      Temperature: "Temperature"
    };

    Object.keys(quickVitals).forEach(key => {
      if (quickVitals[key].trim()) {
        const vt = masterData.vitals.find(v => v.name === mappings[key]);
        if (vt) {
          newVitals.push({ vital_type_id: vt.id, value: quickVitals[key].trim(), unit: vt.unit });
        }
      }
    });

    if (newVitals.length === 0) return alert("Please enter at least one vital value.");
    setFormData(prev => ({ ...prev, vitals: [...prev.vitals, ...newVitals] }));
  };

  const removeVital = (vital_type_id) => {
    setFormData(prev => ({ ...prev, vitals: prev.vitals.filter(v => v.vital_type_id.toString() !== vital_type_id.toString()) }));
  };

  const handleSaveDraft = async () => {
    try {
      await saveDraft({ visitId, data: formData }).unwrap();
      alert("Draft saved");
      refetch();
    } catch (err) {
      alert(err?.data?.message || "Error saving draft");
    }
  };

  const handleComplete = async () => {
    try {
      await completeVisit({ visitId, data: formData }).unwrap();
      alert("Consultation Completed");
      navigate('/app/patients/queue');
    } catch (err) {
      alert(err?.data?.message || "Error completing visit");
    }
  };

  return (
    <ErrorBoundary>
      <div className="workspace-container">

        {/* LEFT PANEL: Context */}
        <div className="workspace-left-panel">

          {/* Patient Snapshot */}
          <div className="patient-snapshot-card">
            <div className="patient-snapshot-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <h2 className="patient-name">{patient.name}</h2>
                <div className="patient-meta">
                  <span>{patient.gender}</span> •
                  <span>{new Date().getFullYear() - new Date(patient.date_of_birth).getFullYear()} yrs</span> •
                  <span>{patient.blood_group || 'Blood Grp Unknown'}</span>
                </div>
              </div>
              <button
                onClick={() => setReportsDrawerOpen(true)}
                className="cf-btn cf-btn-secondary"
                style={{ padding: '6px 12px', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}
              >
                <FileText size={14} />Patient Records
              </button>
            </div>
            <div className="alert-badges">
              {patient.medical_summary?.drug_allergies?.map((a, i) => (
                <span key={i} className="badge-alert badge-red">🔴 {a} Allergy</span>
              ))}
              {patient.medical_summary?.chronic_conditions?.map((c, i) => (
                <span key={i} className="badge-alert badge-orange">🟠 {c}</span>
              ))}
            </div>
          </div>

          {/* Dynamic Health Snapshot */}
          <div className="snapshot-card">
            <h3 className="snapshot-title">📈 Dynamic Health Snapshot</h3>
            {sortedDates.length === 0 ? (
              <p className="text-sm text-gray-500">No previous health data available.</p>
            ) : (
              <div className="vitals-timeline">
                {sortedDates.map(date => {
                  const isExpanded = expandedDate === date;
                  const vitals = vitalsByDate[date];
                  return (
                    <div key={date} className="vital-date-card" onClick={() => setExpandedDate(isExpanded ? null : date)}>
                      <div className="vital-date-header">
                        <span className="font-semibold">{date}</span>
                        <span className="expand-icon">{isExpanded ? '▼' : '▶'}</span>
                      </div>
                      {isExpanded && (
                        <div className="vital-date-details">
                          {vitals.map((v, i) => (
                            <div key={i} className="vital-detail-item">
                              <span className="vital-detail-name">{v.name}</span>
                              <span className="vital-detail-value">{v.value} {v.unit}</span>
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

          {/* Previous Visits */}
          <div className="snapshot-card">
            <h3 className="snapshot-title">🕒 Recent Visits</h3>
            {previousVisits.length === 0 ? <p className="text-sm text-gray-500">No previous visits.</p> : (
              previousVisits.map(v => (
                <div key={v.id} className="history-item text-sm">
                  <div className="font-semibold">{v.visit_date} - {v.visit_type}</div>
                  <div className="text-gray-500 truncate">{v.diagnosis || 'No diagnosis'}</div>
                </div>
              ))
            )}
          </div>

          {/* Current Medicines */}
          <div className="snapshot-card">
            <h3 className="snapshot-title">💊 Active Medications</h3>
            {currentMedicines.length === 0 ? <p className="text-sm text-gray-500">No active medicines.</p> : (
              currentMedicines.map((m, i) => (
                <div key={i} className="history-item text-sm">
                  <div className="font-semibold">{m.medicine}</div>
                  <div className="text-gray-500">{m.dosage} | {m.frequency} | {m.duration}</div>
                </div>
              ))
            )}
          </div>

        </div>

        {/* RIGHT PANEL: Working Area */}
        <div className="workspace-right-panel">
          <div className="consultation-form">

            <div className="form-section">
              <h3 className="section-title">Chief Complaint</h3>
              <textarea
                name="chief_complaint"
                value={formData.chief_complaint}
                onChange={handleChange}
                className="rich-textarea"
                placeholder="Enter patient's chief complaints here..."
              />
            </div>

            <div className="form-section">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '15px' }}>
                <h3 className="section-title" style={{ margin: 0, border: 'none' }}>Vitals</h3>
                {formData.vitals.length > 0 && currentVisit.vitals?.length > 0 && (
                  <span style={{ fontSize: '11px', fontWeight: 700, padding: '4px 10px', background: 'rgba(16,185,129,0.1)', color: '#10b981', borderRadius: '12px' }}>✓ Captured at Check-In</span>
                )}
              </div>

              {formData.vitals.length === 0 ? (
                <div className="quick-vitals-container" style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '8px', padding: '15px' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '10px', marginBottom: '15px' }}>
                    <div>
                      <label style={{ fontSize: '11px', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>BP (mmHg)</label>
                      <input type="text" className="workspace-input" placeholder="120/80" value={quickVitals.BP} onChange={e => setQuickVitals({ ...quickVitals, BP: e.target.value })} />
                    </div>
                    <div>
                      <label style={{ fontSize: '11px', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>Pulse (bpm)</label>
                      <input type="text" className="workspace-input" placeholder="72" value={quickVitals.Pulse} onChange={e => setQuickVitals({ ...quickVitals, Pulse: e.target.value })} />
                    </div>
                    <div>
                      <label style={{ fontSize: '11px', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>Weight (kg)</label>
                      <input type="text" className="workspace-input" placeholder="65" value={quickVitals.Weight} onChange={e => setQuickVitals({ ...quickVitals, Weight: e.target.value })} />
                    </div>
                    <div>
                      <label style={{ fontSize: '11px', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>SpO₂ (%)</label>
                      <input type="text" className="workspace-input" placeholder="98" value={quickVitals.SpO2} onChange={e => setQuickVitals({ ...quickVitals, SpO2: e.target.value })} />
                    </div>
                    <div>
                      <label style={{ fontSize: '11px', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>Temp (°F)</label>
                      <input type="text" className="workspace-input" placeholder="98.6" value={quickVitals.Temperature} onChange={e => setQuickVitals({ ...quickVitals, Temperature: e.target.value })} />
                    </div>
                  </div>
                  <button onClick={handleRecordQuickVitals} className="btn-add-vital" style={{ width: '100%', justifyContent: 'center' }}>
                    Record Vitals
                  </button>
                </div>
              ) : (
                <div className="vitals-container">
                  {/* Display added vitals */}
                  <div className="vitals-chips">
                    {formData.vitals.map(v => {
                      const vt = masterData.vitals.find(m => m.id.toString() === v.vital_type_id.toString());
                      return (
                        <div key={v.vital_type_id} className="vital-chip">
                          <span className="vital-label">{vt?.name}:</span>
                          <span className="vital-val">{v.value} {v.unit}</span>
                          <button onClick={() => removeVital(v.vital_type_id)} className="vital-remove">×</button>
                        </div>
                      );
                    })}
                  </div>

                  {/* Vitals Input Builder */}
                  <div className="vitals-builder">
                    <div className="vitals-builder-grid">
                      <div>
                        <select
                          value={currentVital.vital_type_id}
                          onChange={(e) => setCurrentVital({ ...currentVital, vital_type_id: e.target.value })}
                          className="workspace-input"
                        >
                          <option value="">Select Vital...</option>
                          {masterData.vitals.map(v => (
                            <option key={v.id} value={v.id}>{v.name} {v.unit && `(${v.unit})`}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <input
                          type="text"
                          value={currentVital.value}
                          onChange={(e) => setCurrentVital({ ...currentVital, value: e.target.value })}
                          className="workspace-input"
                          placeholder="Value (e.g. 120/80)"
                        />
                      </div>
                      <button onClick={handleAddVital} className="btn-add-vital">Add</button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="form-section">
              <h3 className="section-title">Diagnosis</h3>
              <textarea
                name="diagnosis"
                value={formData.diagnosis}
                onChange={handleChange}
                className="rich-textarea"
                style={{ minHeight: '60px' }}
                placeholder="e.g., Acute Viral Pharyngitis, Hypertension"
              />
            </div>

            <div className="form-section">
              <h3 className="section-title">Prescription</h3>

              <div className="medicine-builder">
                <div className="medicine-grid" style={{ gridTemplateColumns: '2fr 1fr 1fr 1fr' }}>
                  <select
                    className="workspace-input"
                    value={currentMedicine.medicine_id}
                    onChange={(e) => setCurrentMedicine({ ...currentMedicine, medicine_id: e.target.value })}
                  >
                    <option value="">Search Medicine...</option>
                    {masterData.medicines.map(m => (
                      <option key={m.id} value={m.id}>
                        {m.name} {m.stock !== undefined ? `(Stock: ${m.stock})` : ''}
                      </option>
                    ))}
                  </select>
                  <input type="text" className="workspace-input" placeholder="Dose (e.g. 500mg)" value={currentMedicine.dosage} onChange={(e) => setCurrentMedicine({ ...currentMedicine, dosage: e.target.value })} />
                  <input type="text" className="workspace-input" placeholder="Days (e.g. 5)" value={currentMedicine.duration} onChange={(e) => setCurrentMedicine({ ...currentMedicine, duration: e.target.value })} />
                  <input type="number" className="workspace-input" placeholder="Qty" value={currentMedicine.quantity} onChange={(e) => setCurrentMedicine({ ...currentMedicine, quantity: e.target.value })} min="1" />
                </div>

                <div className="doses-section" style={{ margin: '15px 0', padding: '15px', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '8px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                    <h4 style={{ margin: 0, fontSize: '14px', fontWeight: 600 }}>Specific Doses (Optional)</h4>
                    <button
                      onClick={() => setCurrentMedicine(prev => ({ ...prev, doses: [...(prev.doses || []), { time: 'Morning', instruction: '' }] }))}
                      style={{ background: 'none', border: '1px solid var(--border)', padding: '4px 10px', borderRadius: '4px', fontSize: '12px', cursor: 'pointer', color: 'var(--text-primary)' }}
                    >
                      + Add Dose
                    </button>
                  </div>

                  {currentMedicine.doses && currentMedicine.doses.map((dose, idx) => (
                    <div key={idx} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: '10px', marginBottom: '10px', alignItems: 'center', paddingBottom: '10px', borderBottom: idx < currentMedicine.doses.length - 1 ? '1px dashed var(--border)' : 'none' }}>
                      <div>
                        <label style={{ fontSize: '11px', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>Time</label>
                        <select
                          className="workspace-input"
                          value={dose.time}
                          onChange={(e) => {
                            const newDoses = [...currentMedicine.doses];
                            newDoses[idx].time = e.target.value;
                            setCurrentMedicine({ ...currentMedicine, doses: newDoses });
                          }}
                        >
                          <option value="Morning">Morning</option>
                          <option value="Afternoon">Afternoon</option>
                          <option value="Night">Night</option>
                          <option value="SOS">SOS (As needed)</option>
                        </select>
                      </div>
                      <div>
                        <label style={{ fontSize: '11px', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>Instruction</label>
                        <input
                          type="text"
                          className="workspace-input"
                          placeholder="e.g. Empty Stomach, After Lunch"
                          value={dose.instruction}
                          onChange={(e) => {
                            const newDoses = [...currentMedicine.doses];
                            newDoses[idx].instruction = e.target.value;
                            setCurrentMedicine({ ...currentMedicine, doses: newDoses });
                          }}
                        />
                      </div>
                      <button
                        onClick={() => {
                          const newDoses = currentMedicine.doses.filter((_, i) => i !== idx);
                          setCurrentMedicine({ ...currentMedicine, doses: newDoses });
                        }}
                        style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', marginTop: '20px', fontSize: '16px' }}
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>

                <div style={{ display: 'flex', gap: '10px' }}>
                  <input type="text" placeholder="General Instructions (e.g. Take with warm water)" className="workspace-input" style={{ flex: 1 }} value={currentMedicine.instructions} onChange={(e) => setCurrentMedicine({ ...currentMedicine, instructions: e.target.value })} />
                  <button onClick={handleAddMedicine} className="btn-add-vital">+ Add Medicine</button>
                </div>
              </div>

              <div className="prescribed-list">
                {formData.prescriptions.map((p, index) => {
                  const med = masterData.medicines.find(m => m.id.toString() === p.medicine_id.toString());
                  return (
                    <div key={index} className="prescribed-item">
                      <div>
                        <div className="font-semibold">{med?.name} <span className="text-gray-500 text-sm">Qty: {p.quantity}</span></div>
                        <div className="text-sm text-gray-500">{p.dosage} • {p.frequency} • {p.duration} • {p.instructions}</div>
                      </div>
                      <button onClick={() => removeMedicine(index)} className="text-red-500 hover:text-red-700 px-3 py-1">Remove</button>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="form-section">
              <h3 className="section-title">Lab Tests</h3>
              <div className="medicine-builder">
                <div className="medicine-grid" style={{ gridTemplateColumns: '2fr 2fr auto' }}>
                  <select
                    className="workspace-input"
                    value={currentLab.lab_test_id}
                    onChange={(e) => setCurrentLab({ ...currentLab, lab_test_id: e.target.value })}
                  >
                    <option value="">Search Lab Test...</option>
                    {masterData.labs?.map(l => (
                      <option key={l.id} value={l.id}>{l.name} {l.category ? `(${l.category})` : ''}</option>
                    ))}
                  </select>
                  <input
                    type="text"
                    className="workspace-input"
                    placeholder="Remarks / Instructions"
                    value={currentLab.remarks}
                    onChange={(e) => setCurrentLab({ ...currentLab, remarks: e.target.value })}
                  />
                  <button onClick={handleAddLab} className="btn-add-vital">+ Add Test</button>
                </div>
              </div>
              <div className="prescribed-list">
                {formData.lab_tests.map((lt, index) => {
                  const test = masterData.labs?.find(l => l.id.toString() === lt.lab_test_id.toString());
                  return (
                    <div key={index} className="prescribed-item">
                      <div>
                        <div className="font-semibold">{test?.name}</div>
                        <div className="text-sm text-gray-500">
                          {lt.remarks}
                        </div>
                      </div>
                      <button onClick={() => removeLab(index)} className="text-red-500 hover:text-red-700 px-3 py-1">Remove</button>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="form-section">
              <h3 className="section-title">Clinical Notes & Follow-up</h3>
              <textarea
                name="clinical_notes"
                value={formData.clinical_notes}
                onChange={handleChange}
                className="rich-textarea mb-4"
                placeholder="Any additional clinical notes..."
              />

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                <div>
                  <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Follow-up Date</label>
                  <input
                    type="date"
                    name="follow_up_date"
                    value={formData.follow_up_date}
                    onChange={handleChange}
                    className="workspace-input"
                  />
                </div>
                <div>
                  <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>Follow-up Notes</label>
                  <input
                    type="text"
                    name="follow_up_notes"
                    value={formData.follow_up_notes}
                    onChange={handleChange}
                    className="workspace-input"
                    placeholder="e.g. Come with fasting sugar reports"
                  />
                </div>
              </div>
            </div>

            <div className="form-section flex items-center gap-3 p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
              <input
                type="checkbox"
                id="generate_invoice"
                name="generate_invoice"
                checked={formData.generate_invoice}
                onChange={handleChange}
                className="w-5 h-5 cursor-pointer"
              />
              <label htmlFor="generate_invoice" className="cursor-pointer font-semibold text-blue-800 dark:text-blue-300">
                Generate Invoice upon completion
              </label>
            </div>

          </div>

          {/* Action Bar */}
          <div className="action-bar">
            <button onClick={handleSaveDraft} disabled={isSaving || isCompleting} className="btn-draft">
              {isSaving ? 'Saving...' : 'Save Draft'}
            </button>
            <button onClick={handleComplete} disabled={isCompleting || isSaving} className="btn-complete">
              {isCompleting ? 'Completing...' : 'Complete Visit'}
            </button>
          </div>
        </div>

        {patient && (
          <PatientReportsDrawer
            isOpen={isReportsDrawerOpen}
            onClose={() => setReportsDrawerOpen(false)}
            patientId={patient.id}
          />
        )}

      </div>
    </ErrorBoundary>
  );
};

export default ConsultationWorkspacePage;
