import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGetDiagnosesAnalyticsQuery } from '../../../services/visitApi';
import { Heart, Search, Filter } from 'lucide-react';

const DiagnosesAnalyticsPage = () => {
  const navigate = useNavigate();
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const { data: analyticsData, isLoading, isError } = useGetDiagnosesAnalyticsQuery({ startDate, endDate }, { skip: false });
  const [searchTerm, setSearchTerm] = useState('');

  if (isLoading) return <div className="p-8 text-center text-gray-500">Loading Diagnoses Analytics...</div>;
  if (isError) return <div className="p-8 text-center text-red-500">Error loading data.</div>;

  const diagnoses = analyticsData?.data || [];

  const filteredDiagnoses = diagnoses.filter(d => 
    d.diagnosis.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="module-page" style={{ padding: '20px', maxWidth: '1000px', margin: '0 auto' }}>
      <div className="module-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ width: '40px', height: '40px', background: 'rgba(239,68,68,0.1)', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ef4444' }}>
              <Heart size={20} />
            </div>
            Diagnoses Analytics
          </h1>
          <p style={{ color: 'var(--text-secondary)', marginTop: '4px' }}>Clinic-wide diagnosis analytics and trends.</p>
        </div>
      </div>

      <div className="glass-card" style={{ padding: '20px', display: 'flex', gap: '15px', marginBottom: '24px', flexWrap: 'wrap' }}>
        <div style={{ flex: '1 1 250px', position: 'relative' }}>
          <Search size={18} style={{ position: 'absolute', left: '12px', top: '10px', color: 'var(--text-secondary)' }} />
          <input 
            type="text" 
            placeholder="Search diagnosis..." 
            className="workspace-input"
            style={{ paddingLeft: '38px', width: '100%' }}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        
        <div style={{ flex: '0 1 150px' }}>
          <input 
            type="date" 
            className="workspace-input"
            title="Start Date"
            style={{ width: '100%' }}
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
          />
        </div>

        <div style={{ flex: '0 1 150px' }}>
          <input 
            type="date" 
            className="workspace-input"
            title="End Date"
            style={{ width: '100%' }}
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
          />
        </div>
        
        {(searchTerm || startDate || endDate) && (
          <button onClick={() => { setSearchTerm(''); setStartDate(''); setEndDate(''); }} className="btn-secondary" style={{ whiteSpace: 'nowrap' }}>
            Clear Filters
          </button>
        )}
      </div>

      <div className="glass-card" style={{ padding: '0', overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table className="data-table" style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ background: 'rgba(0,0,0,0.02)', borderBottom: '1px solid var(--border)' }}>
                <th style={{ padding: '15px 20px', fontWeight: 600, color: 'var(--text-secondary)', fontSize: '13px' }}>Disease Name</th>
                <th style={{ padding: '15px 20px', fontWeight: 600, color: 'var(--text-secondary)', fontSize: '13px' }}>Number of Patients</th>
                <th style={{ padding: '15px 20px', fontWeight: 600, color: 'var(--text-secondary)', fontSize: '13px' }}>Number of Visits</th>
                <th style={{ padding: '15px 20px', fontWeight: 600, color: 'var(--text-secondary)', fontSize: '13px', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredDiagnoses.length === 0 ? (
                <tr>
                  <td colSpan="4" style={{ padding: '40px 20px', textAlign: 'center', color: 'var(--text-secondary)' }}>
                    No diagnosis records found.
                  </td>
                </tr>
              ) : (
                filteredDiagnoses.map((d, index) => (
                  <tr key={index} style={{ borderBottom: '1px solid var(--border)', transition: 'background 0.2s' }} className="hover:bg-gray-50/50 dark:hover:bg-white/5">
                    <td style={{ padding: '15px 20px', fontWeight: 600, fontSize: '14px' }}>
                      {d.diagnosis}
                    </td>
                    <td style={{ padding: '15px 20px', fontSize: '14px' }}>
                      <span style={{ background: 'var(--bg-color)', padding: '4px 12px', borderRadius: '20px', fontWeight: 600, border: '1px solid var(--border)' }}>
                        {d.patient_count}
                      </span>
                    </td>
                    <td style={{ padding: '15px 20px', fontSize: '14px' }}>
                      <span style={{ background: 'var(--bg-color)', padding: '4px 12px', borderRadius: '20px', fontWeight: 600, border: '1px solid var(--border)' }}>
                        {d.visit_count}
                      </span>
                    </td>
                    <td style={{ padding: '15px 20px', textAlign: 'right' }}>
                      <button 
                        className="btn-secondary" 
                        onClick={() => navigate(`/app/medical/consultations?diagnosis=${encodeURIComponent(d.diagnosis)}`)}
                        style={{ fontSize: '12px', padding: '6px 12px' }}
                      >
                        View Consultations
                      </button>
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

export default DiagnosesAnalyticsPage;
