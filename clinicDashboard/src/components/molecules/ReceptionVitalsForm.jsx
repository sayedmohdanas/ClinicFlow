import React from 'react';
import { useGetReceptionVitalsQuery } from '../../services/queueApi';
import { Activity, AlertTriangle, FileText } from 'lucide-react';

const inputStyle = {
  width: '100%', padding: '8px 10px', borderRadius: '6px',
  border: '1.5px solid var(--border)', background: 'var(--bg)',
  color: 'var(--text)', fontSize: '12px', outline: 'none',
  fontFamily: 'inherit', boxSizing: 'border-box',
};

const labelStyle = {
  fontSize: '11px', fontWeight: 600, color: 'var(--text-secondary)',
  display: 'block', marginBottom: '4px'
};

export const ReceptionVitalsForm = ({ formData, setFormData }) => {
  const { data: response, isLoading } = useGetReceptionVitalsQuery();
  const receptionVitals = response?.data || [];

  const handleVitalChange = (vitalTypeId, value) => {
    setFormData(prev => {
      const existing = prev.vitals || [];
      const index = existing.findIndex(v => v.vital_type_id === vitalTypeId);
      
      let newVitals;
      if (value.trim() === '') {
        // Remove if empty
        newVitals = existing.filter(v => v.vital_type_id !== vitalTypeId);
      } else if (index >= 0) {
        // Update
        newVitals = [...existing];
        newVitals[index].value = value;
      } else {
        // Add
        const vitalObj = receptionVitals.find(v => v.id === vitalTypeId);
        newVitals = [...existing, { vital_type_id: vitalTypeId, value, unit: vitalObj?.unit }];
      }
      return { ...prev, vitals: newVitals };
    });
  };

  const getVitalValue = (id) => {
    return (formData.vitals || []).find(v => v.vital_type_id === id)?.value || '';
  };

  const toggleCheckbox = (key) => {
    setFormData(prev => ({ ...prev, [key]: !prev[key] }));
  };

  if (isLoading) return <div style={{ fontSize: '12px', color: 'var(--text-secondary)', padding: '10px' }}>Loading vitals form...</div>;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginTop: '4px' }}>
      
      {/* Vitals Grid */}
      {receptionVitals.length > 0 && (
        <div style={{ background: 'rgba(99,102,241,0.03)', padding: '12px', borderRadius: '8px', border: '1px solid rgba(99,102,241,0.1)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '12px', color: 'var(--text)' }}>
            <Activity size={14} style={{ color: 'var(--primary)' }} />
            <span style={{ fontSize: '13px', fontWeight: 700 }}>Initial Vitals (Optional)</span>
          </div>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px' }}>
            {receptionVitals.map(vital => (
              <div key={vital.id}>
                <label style={labelStyle}>{vital.name} {vital.unit && <span style={{fontWeight: 400}}>({vital.unit})</span>}</label>
                <input 
                  type="text" 
                  style={inputStyle} 
                  placeholder="-"
                  value={getVitalValue(vital.id)}
                  onChange={(e) => handleVitalChange(vital.id, e.target.value)}
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Chief Complaint */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px', color: 'var(--text)' }}>
          <FileText size={14} style={{ color: 'var(--primary)' }} />
          <span style={{ fontSize: '13px', fontWeight: 700 }}>Chief Complaint (Optional)</span>
        </div>
        <input 
          type="text" 
          style={inputStyle} 
          placeholder="e.g. Fever since yesterday, Headache..."
          value={formData.chief_complaint || ''}
          onChange={(e) => setFormData(p => ({ ...p, chief_complaint: e.target.value }))}
        />
      </div>

      {/* Flags */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '4px', background: 'var(--bg)', padding: '12px', borderRadius: '8px', border: '1px solid var(--border)' }}>
        <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '13px', color: formData.is_emergency ? '#ef4444' : 'var(--text)' }}>
          <input 
            type="checkbox" 
            checked={formData.is_emergency || false}
            onChange={() => toggleCheckbox('is_emergency')}
            style={{ width: '15px', height: '15px', accentColor: '#ef4444' }}
          />
          <AlertTriangle size={15} />
          <span style={{ fontWeight: formData.is_emergency ? 600 : 500 }}>Mark as Emergency Priority</span>
        </label>
        
        <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '13px', color: 'var(--text)' }}>
          <input 
            type="checkbox" 
            checked={formData.has_previous_reports || false}
            onChange={() => toggleCheckbox('has_previous_reports')}
            style={{ width: '15px', height: '15px', accentColor: 'var(--primary)' }}
          />
          <FileText size={15} />
          <span style={{ fontWeight: 500 }}>Patient brought previous reports</span>
        </label>
      </div>

    </div>
  );
};
