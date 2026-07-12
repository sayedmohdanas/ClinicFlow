import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGetAllConsultationsQuery } from '../../../services/visitApi';
import { Search, FileText, Printer, Download, Eye, Stethoscope } from 'lucide-react';

const ConsultationHistoryPage = () => {
  const navigate = useNavigate();
  const { data: visitsData, isLoading, isError, refetch } = useGetAllConsultationsQuery();
  const [searchTerm, setSearchTerm] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [diagnosisFilter, setDiagnosisFilter] = useState('');

  if (isLoading) return <div className="p-8 text-center text-gray-500">Loading Consultation History...</div>;
  if (isError) return <div className="p-8 text-center text-red-500">Failed to load consultations. <button onClick={refetch} className="text-blue-500 underline ml-2">Retry</button></div>;

  const visits = visitsData?.data || [];

  // Filter Logic
  const filteredVisits = visits.filter(visit => {
    const searchLower = searchTerm.toLowerCase();
    const patientName = visit.patient?.name?.toLowerCase() || '';
    const patientPhone = visit.patient?.phone || '';
    const visitId = visit.visit_number?.toLowerCase() || '';
    
    const matchesSearch = patientName.includes(searchLower) || patientPhone.includes(searchLower) || visitId.includes(searchLower);
    
    let matchesDate = true;
    if (dateFilter) {
      matchesDate = visit.visit_date === dateFilter;
    }

    let matchesDiagnosis = true;
    if (diagnosisFilter) {
      const diag = visit.diagnosis?.toLowerCase() || '';
      matchesDiagnosis = diag.includes(diagnosisFilter.toLowerCase());
    }

    return matchesSearch && matchesDate && matchesDiagnosis;
  });

  const getPrescriptionSummary = (visit) => {
    if (!visit.prescriptions || visit.prescriptions.length === 0) return "No medicines prescribed";
    const medNames = visit.prescriptions.map(p => p.medicine?.name).filter(Boolean);
    if (medNames.length <= 2) return medNames.join(', ');
    return `${medNames.slice(0, 2).join(', ')} +${medNames.length - 2} more`;
  };

  return (
    <div className="module-page" style={{ padding: '20px', maxWidth: '1200px', margin: '0 auto' }}>
      <div className="module-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ width: '40px', height: '40px', background: 'var(--primary-glow)', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--primary)' }}>
              <FileText size={20} />
            </div>
            Consultation History
          </h1>
          <p style={{ color: 'var(--text-secondary)', marginTop: '4px' }}>A complete record of all clinical encounters across the practice.</p>
        </div>
      </div>

      <div className="glass-card" style={{ padding: '20px', display: 'flex', gap: '15px', marginBottom: '24px', flexWrap: 'wrap' }}>
        <div style={{ flex: '1 1 300px', position: 'relative' }}>
          <Search size={18} style={{ position: 'absolute', left: '12px', top: '10px', color: 'var(--text-secondary)' }} />
          <input 
            type="text" 
            placeholder="Search by patient name, phone, or visit ID..." 
            className="workspace-input"
            style={{ paddingLeft: '38px', width: '100%' }}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        
        <div style={{ flex: '1 1 200px' }}>
          <input 
            type="date" 
            className="workspace-input" 
            style={{ width: '100%' }}
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
          />
        </div>

        <div style={{ flex: '1 1 200px' }}>
          <input 
            type="text" 
            placeholder="Filter by diagnosis..." 
            className="workspace-input" 
            style={{ width: '100%' }}
            value={diagnosisFilter}
            onChange={(e) => setDiagnosisFilter(e.target.value)}
          />
        </div>
        
        {(searchTerm || dateFilter || diagnosisFilter) && (
          <button onClick={() => { setSearchTerm(''); setDateFilter(''); setDiagnosisFilter(''); }} className="btn-secondary" style={{ whiteSpace: 'nowrap' }}>
            Clear Filters
          </button>
        )}
      </div>

      <div className="glass-card" style={{ padding: '0', overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table className="data-table" style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ background: 'rgba(0,0,0,0.02)', borderBottom: '1px solid var(--border)' }}>
                <th style={{ padding: '15px 20px', fontWeight: 600, color: 'var(--text-secondary)', fontSize: '13px' }}>Visit ID</th>
                <th style={{ padding: '15px 20px', fontWeight: 600, color: 'var(--text-secondary)', fontSize: '13px' }}>Date</th>
                <th style={{ padding: '15px 20px', fontWeight: 600, color: 'var(--text-secondary)', fontSize: '13px' }}>Patient</th>
                <th style={{ padding: '15px 20px', fontWeight: 600, color: 'var(--text-secondary)', fontSize: '13px' }}>Diagnosis</th>
                <th style={{ padding: '15px 20px', fontWeight: 600, color: 'var(--text-secondary)', fontSize: '13px' }}>Prescription Summary</th>
                <th style={{ padding: '15px 20px', fontWeight: 600, color: 'var(--text-secondary)', fontSize: '13px' }}>Status</th>
                <th style={{ padding: '15px 20px', fontWeight: 600, color: 'var(--text-secondary)', fontSize: '13px', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredVisits.length === 0 ? (
                <tr>
                  <td colSpan="7" style={{ padding: '40px 20px', textAlign: 'center', color: 'var(--text-secondary)' }}>
                    No consultations found matching your criteria.
                  </td>
                </tr>
              ) : (
                filteredVisits.map(visit => (
                  <tr key={visit.id} style={{ borderBottom: '1px solid var(--border)', transition: 'background 0.2s' }} className="hover:bg-gray-50/50 dark:hover:bg-white/5">
                    <td style={{ padding: '15px 20px', fontSize: '13px', fontWeight: 500 }}>
                      {visit.visit_number}
                    </td>
                    <td style={{ padding: '15px 20px', fontSize: '13px' }}>
                      {new Date(visit.visit_date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                    </td>
                    <td style={{ padding: '15px 20px' }}>
                      <div style={{ fontWeight: 600, fontSize: '14px', color: 'var(--text)' }}>{visit.patient?.name}</div>
                      <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{visit.patient?.phone}</div>
                    </td>
                    <td style={{ padding: '15px 20px', fontSize: '13px' }}>
                      {visit.diagnosis || <span style={{ color: 'var(--text-secondary)', fontStyle: 'italic' }}>Not specified</span>}
                    </td>
                    <td style={{ padding: '15px 20px', fontSize: '13px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <Stethoscope size={14} style={{ color: 'var(--primary)' }} />
                        {getPrescriptionSummary(visit)}
                      </div>
                    </td>
                    <td style={{ padding: '15px 20px' }}>
                      <span style={{ 
                        padding: '4px 10px', 
                        borderRadius: '20px', 
                        fontSize: '11px', 
                        fontWeight: 700,
                        background: visit.status === 'COMPLETED' ? 'rgba(16,185,129,0.1)' : 'rgba(245,158,11,0.1)',
                        color: visit.status === 'COMPLETED' ? '#10b981' : '#f59e0b'
                      }}>
                        {visit.status}
                      </span>
                    </td>
                    <td style={{ padding: '15px 20px', textAlign: 'right' }}>
                      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                        <button 
                          title="View Details"
                          className="btn-icon" 
                          onClick={() => navigate(`/app/medical/consultations/${visit.id}`)}
                          style={{ width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '8px', background: 'var(--surface)', border: '1px solid var(--border)' }}
                        >
                          <Eye size={14} />
                        </button>
                        {visit.status === 'COMPLETED' && (
                          <>
                            <button 
                              title="Print Prescription"
                              className="btn-icon hover:bg-blue-50 hover:text-blue-600" 
                              onClick={() => alert("Printing prescription feature coming soon...")}
                              style={{ width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '8px', background: 'var(--surface)', border: '1px solid var(--border)' }}
                            >
                              <Printer size={14} />
                            </button>
                            <button 
                              title="Download PDF"
                              className="btn-icon hover:bg-green-50 hover:text-green-600" 
                              onClick={() => alert("Downloading PDF feature coming soon...")}
                              style={{ width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '8px', background: 'var(--surface)', border: '1px solid var(--border)' }}
                            >
                              <Download size={14} />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ConsultationHistoryPage;
