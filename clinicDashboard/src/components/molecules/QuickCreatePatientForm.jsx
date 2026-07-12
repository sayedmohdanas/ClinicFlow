import React, { useState } from 'react';
import { useCreatePatientMutation } from '../../services/patientApi';
import { User, Phone, CheckCircle, X } from 'lucide-react';

const inputStyle = {
  width: '100%', padding: '10px 12px', borderRadius: '8px',
  border: '1.5px solid var(--border)', background: 'var(--bg)',
  color: 'var(--text)', fontSize: '13px', outline: 'none', boxSizing: 'border-box'
};

export const QuickCreatePatientForm = ({ onSuccess, onCancel }) => {
  const [form, setForm] = useState({ name: '', phone: '', age: '', gender: 'Male' });
  const [createPatient, { isLoading, error }] = useCreatePatientMutation();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await createPatient(form).unwrap();
      if (response.success) {
        onSuccess(response.data);
      }
    } catch (err) {
      console.error("Failed to create patient:", err);
    }
  };

  return (
    <div style={{ padding: '16px', background: 'var(--surface)', border: '1px solid var(--primary)', borderRadius: '12px', position: 'relative' }}>
      <button onClick={onCancel} style={{ position: 'absolute', top: '12px', right: '12px', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)' }}>
        <X size={16} />
      </button>
      
      <h3 style={{ margin: '0 0 16px', fontSize: '15px', color: 'var(--text)', display: 'flex', alignItems: 'center', gap: '6px' }}>
        <User size={16} style={{ color: 'var(--primary)' }} /> Quick Register Patient
      </h3>
      
      {error && <div style={{ marginBottom: '12px', fontSize: '12px', color: '#dc2626' }}>{error.data?.message || 'Registration failed'}</div>}

      <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
        <div style={{ gridColumn: 'span 2' }}>
          <label style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '4px', display: 'block' }}>Full Name *</label>
          <input required style={inputStyle} placeholder="E.g. Rajesh Kumar" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
        </div>
        
        <div>
          <label style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '4px', display: 'block' }}>Phone Number *</label>
          <input required type="tel" maxLength={10} style={inputStyle} placeholder="10-digit mobile" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
        </div>
        
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
          <div>
            <label style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '4px', display: 'block' }}>Age</label>
            <input style={inputStyle} placeholder="Years" value={form.age} onChange={e => setForm({ ...form, age: e.target.value })} />
          </div>
          <div>
            <label style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '4px', display: 'block' }}>Gender</label>
            <select style={{ ...inputStyle, cursor: 'pointer' }} value={form.gender} onChange={e => setForm({ ...form, gender: e.target.value })}>
              <option>Male</option>
              <option>Female</option>
              <option>Other</option>
            </select>
          </div>
        </div>

        <div style={{ gridColumn: 'span 2', marginTop: '8px', display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
          <button type="button" onClick={onCancel} style={{ padding: '8px 16px', background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: '8px', fontSize: '13px', cursor: 'pointer', color: 'var(--text)' }}>
            Cancel
          </button>
          <button type="submit" disabled={isLoading} style={{ padding: '8px 16px', background: 'var(--primary)', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}>
            {isLoading ? 'Saving...' : 'Save & Select'}
          </button>
        </div>
      </form>
    </div>
  );
};
