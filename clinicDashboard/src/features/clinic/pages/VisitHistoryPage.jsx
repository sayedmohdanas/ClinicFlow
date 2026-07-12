import React, { useState, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { 
  Search, 
  Calendar, 
  FileText, 
  Plus, 
  ChevronRight, 
  ChevronDown, 
  Activity, 
  Pill, 
  FileCode, 
  Clock, 
  Filter, 
  X,
  User,
  Heart,
  TrendingUp,
  Download,
  AlertCircle
} from 'lucide-react';

// Rich Mock Data representing patient visits, diagnoses, and prescriptions
const MOCK_VISITS = [
  {
    id: 101,
    patientId: 'P001',
    patientName: 'Aarav Sharma',
    patientPhone: '+91 98765 43210',
    patientAge: 45,
    patientGender: 'Male',
    visitDate: '2026-07-04',
    time: '10:30 AM',
    doctorName: 'Dr. Farhan Khan',
    department: 'General Medicine',
    vitals: { bp: '130/85 mmHg', weight: '72 kg', temp: '98.6 °F', pulse: '78 bpm', spo2: '98%' },
    diagnoses: [
      { code: 'I10', name: 'Essential (primary) hypertension', type: 'Chronic', notes: 'Blood pressure slightly elevated but stable with medication.' }
    ],
    prescriptions: [
      { name: 'Telmisartan 40mg', dosage: '1-0-0', duration: '30 Days', instructions: 'Before breakfast', qty: 30, status: 'Dispensed' },
      { name: 'Amlodipine 5mg', dosage: '0-0-1', duration: '30 Days', instructions: 'Before sleep', qty: 30, status: 'Dispensed' }
    ],
    notes: 'Patient feels good. Compliance with lifestyle adjustments is positive.'
  },
  {
    id: 102,
    patientId: 'P002',
    patientName: 'Priya Patel',
    patientPhone: '+91 87654 32109',
    patientAge: 29,
    patientGender: 'Female',
    visitDate: '2026-07-03',
    time: '02:15 PM',
    doctorName: 'Dr. Sarah Smith',
    department: 'Pediatrics & Immunology',
    vitals: { bp: '112/70 mmHg', weight: '54 kg', temp: '101.2 °F', pulse: '92 bpm', spo2: '99%' },
    diagnoses: [
      { code: 'J06.9', name: 'Acute upper respiratory infection, unspecified', type: 'Acute', notes: 'High grade fever with mild cough and body ache.' }
    ],
    prescriptions: [
      { name: 'Paracetamol 650mg', dosage: '1-1-1', duration: '5 Days', instructions: 'After meals (only in case of fever > 100°F)', qty: 15, status: 'Dispensed' },
      { name: 'Amoxicillin 500mg', dosage: '1-0-1', duration: '5 Days', instructions: 'After meals', qty: 10, status: 'Pending' },
      { name: 'Cetirizine 10mg', dosage: '0-0-1', duration: '7 Days', instructions: 'Before sleep', qty: 7, status: 'Dispensed' }
    ],
    notes: 'Advised rest and warm fluids. Review in 3 days if fever persists.'
  },
  {
    id: 103,
    patientId: 'P003',
    patientName: 'Rajesh Verma',
    patientPhone: '+91 76543 21098',
    patientAge: 62,
    patientGender: 'Male',
    visitDate: '2026-07-01',
    time: '11:00 AM',
    doctorName: 'Dr. Farhan Khan',
    department: 'General Medicine',
    vitals: { bp: '142/90 mmHg', weight: '88 kg', temp: '98.2 °F', pulse: '84 bpm', spo2: '96%' },
    diagnoses: [
      { code: 'E11.9', name: 'Type 2 diabetes mellitus without complications', type: 'Chronic', notes: 'Fasting blood glucose: 145 mg/dL. HBA1c: 7.2%' },
      { code: 'I10', name: 'Essential (primary) hypertension', type: 'Chronic', notes: 'Stage 2 hypertension detected. Starting medication.' }
    ],
    prescriptions: [
      { name: 'Metformin 500mg ER', dosage: '1-0-1', duration: '60 Days', instructions: 'With meals', qty: 120, status: 'Dispensed' },
      { name: 'Losartan 50mg', dosage: '1-0-0', duration: '60 Days', instructions: 'Before breakfast', qty: 60, status: 'Dispensed' }
    ],
    notes: 'Referral sent for diabetic retinopathy screening. Advised low carb diet.'
  },
  {
    id: 104,
    patientId: 'P001',
    patientName: 'Aarav Sharma',
    patientPhone: '+91 98765 43210',
    patientAge: 45,
    patientGender: 'Male',
    visitDate: '2026-06-15',
    time: '09:45 AM',
    doctorName: 'Dr. Farhan Khan',
    department: 'General Medicine',
    vitals: { bp: '148/95 mmHg', weight: '74 kg', temp: '98.4 °F', pulse: '82 bpm', spo2: '97%' },
    diagnoses: [
      { code: 'I10', name: 'Essential (primary) hypertension', type: 'Chronic', notes: 'Initial screening showing elevated blood pressure.' }
    ],
    prescriptions: [
      { name: 'Telmisartan 40mg', dosage: '1-0-0', duration: '30 Days', instructions: 'Before breakfast', qty: 30, status: 'Dispensed' }
    ],
    notes: 'Advised sodium restricted diet and home BP monitoring log.'
  },
  {
    id: 105,
    patientId: 'P004',
    patientName: 'Meera Nair',
    patientPhone: '+91 65432 10987',
    patientAge: 35,
    patientGender: 'Female',
    visitDate: '2026-06-28',
    time: '04:30 PM',
    doctorName: 'Dr. Sarah Smith',
    department: 'Gynecology',
    vitals: { bp: '110/70 mmHg', weight: '60 kg', temp: '98.6 °F', pulse: '72 bpm', spo2: '99%' },
    diagnoses: [
      { code: 'Z01.419', name: 'Encounter for gynecological examination (general) without abnormal findings', type: 'Preventive', notes: 'Routine checkup. All vitals normal.' }
    ],
    prescriptions: [
      { name: 'Multivitamins & Minerals', dosage: '0-1-0', duration: '30 Days', instructions: 'After lunch', qty: 30, status: 'Dispensed' }
    ],
    notes: 'Patient in good health. Advised annual follow-up.'
  }
];

export const VisitHistoryPage = () => {
  const [searchParams] = useSearchParams();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState('All'); // All, Chronic, Acute, Preventive
  const [expandedVisitId, setExpandedVisitId] = useState(null);
  const [selectedPatientId, setSelectedPatientId] = useState(searchParams.get('patientId') || 'All'); // Filter by a specific patient

  // Get unique patients for filtering dropdown
  const uniquePatients = useMemo(() => {
    const map = new Map();
    MOCK_VISITS.forEach(v => {
      map.set(v.patientId, v.patientName);
    });
    return Array.from(map.entries()).map(([id, name]) => ({ id, name }));
  }, []);

  // Filter logic
  const filteredVisits = useMemo(() => {
    return MOCK_VISITS.filter((visit) => {
      const matchesSearch = 
        visit.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        visit.patientId.toLowerCase().includes(searchTerm.toLowerCase()) ||
        visit.patientPhone.includes(searchTerm) ||
        visit.diagnoses.some(d => d.name.toLowerCase().includes(searchTerm.toLowerCase()));

      const matchesPatient = selectedPatientId === 'All' || visit.patientId === selectedPatientId;

      const matchesType = selectedType === 'All' || visit.diagnoses.some(d => d.type === selectedType);

      return matchesSearch && matchesPatient && matchesType;
    });
  }, [searchTerm, selectedPatientId, selectedType]);

  // Statistics calculation
  const stats = useMemo(() => {
    let totalVisits = filteredVisits.length;
    let uniquePatientsCount = new Set(filteredVisits.map(v => v.patientId)).size;
    let pendingPrescriptions = filteredVisits.reduce((acc, visit) => {
      return acc + visit.prescriptions.filter(p => p.status === 'Pending').length;
    }, 0);
    
    // Top diagnosis count
    const diagCount = {};
    filteredVisits.forEach(v => {
      v.diagnoses.forEach(d => {
        diagCount[d.name] = (diagCount[d.name] || 0) + 1;
      });
    });
    let topDiagnosis = Object.keys(diagCount).reduce((a, b) => diagCount[a] > diagCount[b] ? a : b, 'N/A');
    if (topDiagnosis !== 'N/A' && topDiagnosis.length > 30) {
      topDiagnosis = topDiagnosis.substring(0, 28) + '...';
    }

    return { totalVisits, uniquePatientsCount, pendingPrescriptions, topDiagnosis };
  }, [filteredVisits]);

  const toggleExpand = (id) => {
    setExpandedVisitId(expandedVisitId === id ? null : id);
  };

  return (
    <div className="module-container fade-in" style={{ padding: '24px' }}>
      {/* Header */}
      <div className="flex justify-between items-center mb-6" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 700, margin: 0 }}>Visit History & Logs</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginTop: '4px' }}>
            Browse complete patient visit history, diagnosis logs, and prescription records.
          </p>
        </div>
        <button className="cf-btn cf-btn-secondary" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Download size={16} /> Export Logs
        </button>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid-cols-4" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px', marginBottom: '24px' }}>
        <div className="card glass hover-card" style={{ padding: '20px', borderRadius: '16px', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ padding: '12px', borderRadius: '12px', background: 'rgba(99, 102, 241, 0.1)', color: 'var(--primary)' }}>
            <Calendar size={22} />
          </div>
          <div>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', margin: 0 }}>Total Recorded Visits</p>
            <h3 style={{ fontSize: '24px', fontWeight: 700, margin: '4px 0 0 0' }}>{stats.totalVisits}</h3>
          </div>
        </div>

        <div className="card glass hover-card" style={{ padding: '20px', borderRadius: '16px', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ padding: '12px', borderRadius: '12px', background: 'rgba(16, 185, 129, 0.1)', color: '#10b981' }}>
            <User size={22} />
          </div>
          <div>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', margin: 0 }}>Active Patients</p>
            <h3 style={{ fontSize: '24px', fontWeight: 700, margin: '4px 0 0 0' }}>{stats.uniquePatientsCount}</h3>
          </div>
        </div>

        <div className="card glass hover-card" style={{ padding: '20px', borderRadius: '16px', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ padding: '12px', borderRadius: '12px', background: 'rgba(245, 158, 11, 0.1)', color: '#f59e0b' }}>
            <Pill size={22} />
          </div>
          <div>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', margin: 0 }}>Pending Pharmacy</p>
            <h3 style={{ fontSize: '24px', fontWeight: 700, margin: '4px 0 0 0' }}>{stats.pendingPrescriptions}</h3>
          </div>
        </div>

        <div className="card glass hover-card" style={{ padding: '20px', borderRadius: '16px', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ padding: '12px', borderRadius: '12px', background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444' }}>
            <Activity size={22} />
          </div>
          <div>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', margin: 0 }}>Top Diagnosis</p>
            <h3 style={{ fontSize: '15px', fontWeight: 700, margin: '4px 0 0 0', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={stats.topDiagnosis}>
              {stats.topDiagnosis}
            </h3>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="card glass" style={{ padding: '16px 20px', borderRadius: '16px', marginBottom: '24px', display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'center' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: '240px' }}>
          <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
          <input
            type="text"
            placeholder="Search by name, ID, phone, or diagnosis..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              width: '100%',
              padding: '10px 16px 10px 40px',
              borderRadius: '10px',
              border: '1px solid var(--border-color)',
              background: 'rgba(255, 255, 255, 0.05)',
              color: 'var(--text-primary)',
              fontSize: '14px',
              outline: 'none'
            }}
          />
          {searchTerm && (
            <X 
              size={16} 
              onClick={() => setSearchTerm('')} 
              style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', cursor: 'pointer', color: 'var(--text-secondary)' }} 
            />
          )}
        </div>

        {/* Patient Selection Dropdown */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Filter size={16} style={{ color: 'var(--text-secondary)' }} />
          <select
            value={selectedPatientId}
            onChange={(e) => setSelectedPatientId(e.target.value)}
            style={{
              padding: '10px 14px',
              borderRadius: '10px',
              border: '1px solid var(--border-color)',
              background: 'rgba(255, 255, 255, 0.05)',
              color: 'var(--text-primary)',
              fontSize: '14px',
              outline: 'none',
              cursor: 'pointer'
            }}
          >
            <option value="All">All Patients</option>
            {uniquePatients.map(p => (
              <option key={p.id} value={p.id}>{p.id} - {p.name}</option>
            ))}
          </select>
        </div>

        {/* Diagnosis Type Filter */}
        <div style={{ display: 'flex', gap: '8px' }}>
          {['All', 'Chronic', 'Acute', 'Preventive'].map((type) => (
            <button
              key={type}
              onClick={() => setSelectedType(type)}
              style={{
                padding: '8px 14px',
                borderRadius: '8px',
                border: 'none',
                background: selectedType === type ? 'var(--primary)' : 'rgba(255, 255, 255, 0.05)',
                color: selectedType === type ? '#fff' : 'var(--text-primary)',
                fontSize: '13px',
                fontWeight: 500,
                cursor: 'pointer',
                transition: 'all 0.2s'
              }}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      {/* Visits List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {filteredVisits.length === 0 ? (
          <div className="card glass" style={{ padding: '40px', textAlign: 'center', borderRadius: '16px' }}>
            <AlertCircle size={40} style={{ color: 'var(--text-secondary)', marginBottom: '12px' }} />
            <h3 style={{ margin: 0, fontWeight: 600 }}>No visits matching filters found</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginTop: '6px' }}>Try widening your search terms or resetting filters.</p>
          </div>
        ) : (
          filteredVisits.map((visit) => {
            const isExpanded = expandedVisitId === visit.id;
            return (
              <div 
                key={visit.id} 
                className="card glass hover-card" 
                style={{ 
                  borderRadius: '16px', 
                  border: isExpanded ? '1px solid var(--primary)' : '1px solid var(--border-color)',
                  overflow: 'hidden',
                  transition: 'all 0.3s'
                }}
              >
                {/* Header Summary Row */}
                <div 
                  onClick={() => toggleExpand(visit.id)}
                  style={{ 
                    padding: '20px', 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'space-between',
                    cursor: 'pointer',
                    background: isExpanded ? 'rgba(99, 102, 241, 0.03)' : 'transparent'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flex: 1 }}>
                    <div className="patient-avatar" style={{ width: '40px', height: '40px', fontSize: '15px' }}>
                      {visit.patientName[0]}
                    </div>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontWeight: 600, fontSize: '15px' }}>{visit.patientName}</span>
                        <span style={{ fontSize: '12px', padding: '2px 8px', borderRadius: '12px', background: 'rgba(255,255,255,0.08)', color: 'var(--text-secondary)' }}>
                          {visit.patientId}
                        </span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginTop: '4px', fontSize: '13px', color: 'var(--text-secondary)' }}>
                        <span>{visit.patientGender}, {visit.patientAge} Yrs</span>
                        <span>•</span>
                        <span>{visit.patientPhone}</span>
                      </div>
                    </div>
                  </div>

                  {/* Visit Details Header */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '32px', marginRight: '24px' }}>
                    <div>
                      <span style={{ display: 'block', fontSize: '11px', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Visit Date</span>
                      <span style={{ fontSize: '13px', fontWeight: 500, display: 'flex', alignItems: 'center', gap: '4px', marginTop: '2px' }}>
                        <Calendar size={13} style={{ color: 'var(--primary)' }} /> {visit.visitDate}
                      </span>
                    </div>

                    <div>
                      <span style={{ display: 'block', fontSize: '11px', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Diagnosis</span>
                      <span style={{ 
                        fontSize: '13px', 
                        fontWeight: 500, 
                        color: 'var(--primary)',
                        display: 'block', 
                        marginTop: '2px',
                        maxWidth: '200px',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap'
                      }}>
                        {visit.diagnoses[0]?.name || 'N/A'}
                      </span>
                    </div>

                    <div>
                      <span style={{ display: 'block', fontSize: '11px', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Consultant</span>
                      <span style={{ fontSize: '13px', fontWeight: 500, display: 'block', marginTop: '2px' }}>
                        {visit.doctorName}
                      </span>
                    </div>
                  </div>

                  {/* Toggle Button */}
                  <div>
                    {isExpanded ? <ChevronDown size={20} style={{ color: 'var(--primary)' }} /> : <ChevronRight size={20} style={{ color: 'var(--text-secondary)' }} />}
                  </div>
                </div>

                {/* Expanded Details Section */}
                {isExpanded && (
                  <div style={{ borderTop: '1px solid var(--border-color)', padding: '24px', background: 'rgba(0,0,0,0.02)' }}>
                    {/* Vitals Summary Row */}
                    <div style={{ marginBottom: '24px' }}>
                      <h4 style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', fontWeight: 600, margin: '0 0 12px 0', color: 'var(--text-secondary)' }}>
                        <Activity size={16} /> Patient Vitals Checked
                      </h4>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px' }}>
                        {Object.entries(visit.vitals).map(([key, val]) => (
                          <div key={key} style={{ flex: 1, minWidth: '120px', padding: '12px', background: 'rgba(255,255,255,0.03)', borderRadius: '10px', border: '1px solid var(--border-color)' }}>
                            <span style={{ display: 'block', fontSize: '11px', color: 'var(--text-secondary)', textTransform: 'capitalize' }}>{key}</span>
                            <span style={{ display: 'block', fontSize: '14px', fontWeight: 600, marginTop: '4px' }}>{val}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.2fr', gap: '24px' }}>
                      {/* Diagnoses Panel */}
                      <div>
                        <h4 style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', fontWeight: 600, margin: '0 0 12px 0', color: 'var(--text-secondary)' }}>
                          <Heart size={16} /> Diagnosed Conditions
                        </h4>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                          {visit.diagnoses.map((diag, index) => (
                            <div key={index} style={{ padding: '16px', background: 'rgba(99, 102, 241, 0.02)', borderLeft: '3px solid var(--primary)', borderRadius: '0 10px 10px 0' }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                <span style={{ fontWeight: 600, fontSize: '14px' }}>{diag.name}</span>
                                <span style={{ 
                                  fontSize: '11px', 
                                  padding: '2px 8px', 
                                  borderRadius: '10px', 
                                  fontWeight: 600,
                                  background: diag.type === 'Chronic' ? 'rgba(239, 68, 68, 0.1)' : diag.type === 'Acute' ? 'rgba(245, 158, 11, 0.1)' : 'rgba(16, 185, 129, 0.1)',
                                  color: diag.type === 'Chronic' ? '#ef4444' : diag.type === 'Acute' ? '#f59e0b' : '#10b981'
                                }}>
                                  {diag.type}
                                </span>
                              </div>
                              <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '4px' }}>
                                <strong>ICD Code:</strong> {diag.code}
                              </div>
                              <p style={{ margin: '8px 0 0 0', fontSize: '13px', color: 'var(--text-secondary)' }}>
                                {diag.notes}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Prescriptions Panel */}
                      <div>
                        <h4 style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', fontWeight: 600, margin: '0 0 12px 0', color: 'var(--text-secondary)' }}>
                          <Pill size={16} /> Prescribed Medicines
                        </h4>
                        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
                          <thead>
                            <tr style={{ borderBottom: '1px solid var(--border-color)' }}>
                              <th style={{ padding: '8px 4px', color: 'var(--text-secondary)', fontWeight: 500 }}>Medicine</th>
                              <th style={{ padding: '8px 4px', color: 'var(--text-secondary)', fontWeight: 500 }}>Dosage</th>
                              <th style={{ padding: '8px 4px', color: 'var(--text-secondary)', fontWeight: 500 }}>Duration</th>
                              <th style={{ padding: '8px 4px', color: 'var(--text-secondary)', fontWeight: 500 }}>Qty</th>
                              <th style={{ padding: '8px 4px', color: 'var(--text-secondary)', fontWeight: 500, textAlign: 'right' }}>Status</th>
                            </tr>
                          </thead>
                          <tbody>
                            {visit.prescriptions.map((med, index) => (
                              <tr key={index} style={{ borderBottom: '1px dashed var(--border-color)' }}>
                                <td style={{ padding: '12px 4px' }}>
                                  <div style={{ fontWeight: 600 }}>{med.name}</div>
                                  <div style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '2px' }}>{med.instructions}</div>
                                </td>
                                <td style={{ padding: '12px 4px' }}>{med.dosage}</td>
                                <td style={{ padding: '12px 4px' }}>{med.duration}</td>
                                <td style={{ padding: '12px 4px' }}>{med.qty}</td>
                                <td style={{ padding: '12px 4px', textAlign: 'right' }}>
                                  <span style={{ 
                                    fontSize: '11px', 
                                    padding: '2px 8px', 
                                    borderRadius: '10px',
                                    background: med.status === 'Dispensed' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(245, 158, 11, 0.1)',
                                    color: med.status === 'Dispensed' ? '#10b981' : '#f59e0b',
                                    fontWeight: 500
                                  }}>
                                    {med.status}
                                  </span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    {/* Consultant Notes Section */}
                    {visit.notes && (
                      <div style={{ marginTop: '24px', padding: '16px', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-color)', borderRadius: '12px' }}>
                        <h5 style={{ margin: '0 0 6px 0', fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)' }}>Clinical Notes</h5>
                        <p style={{ margin: 0, fontSize: '13.5px', lineHeight: '1.5', color: 'var(--text-secondary)' }}>{visit.notes}</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default VisitHistoryPage;
