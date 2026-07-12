import React from 'react';
import { api } from '../../services/api';

// For now, doctor API doesn't exist, we will mock the doctor API using a mock query or hardcoded options for DoctorSelect
// In the future this should call useGetStaffQuery({ role: 'DOCTOR' })

const MOCK_DOCTORS = [
  { id: 1, name: 'Dr. ZA khan' },
  { id: 2, name: 'Dr. Arjun Sharma' }
];

export const DoctorSelect = ({ value, onChange, style }) => {
  return (
    <select 
      value={value || ''} 
      onChange={(e) => onChange(e.target.value)}
      style={{
        width: '100%', padding: '10px 12px', borderRadius: '8px',
        border: '1.5px solid var(--border)', background: 'var(--bg)',
        color: 'var(--text)', fontSize: '13px', outline: 'none', cursor: 'pointer',
        ...style
      }}
    >
      <option value="">Select Doctor...</option>
      {MOCK_DOCTORS.map(d => (
        <option key={d.id} value={d.id}>{d.name}</option>
      ))}
    </select>
  );
};
