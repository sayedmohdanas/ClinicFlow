import React, { useState, useEffect, useRef } from 'react';
import { Search, PlusCircle, User, Phone } from 'lucide-react';
import { useGetPatientsQuery } from '../../services/patientApi';

export const PatientSearch = ({ onSelect, onAddNew, placeholder = "Search by name, phone, or ID..." }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedTerm, setDebouncedTerm] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const wrapperRef = useRef(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedTerm(searchTerm);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  const { data: response, isLoading } = useGetPatientsQuery(debouncedTerm, { skip: !isOpen });
  const patients = response?.data || [];

  // Close dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSelect = (patient) => {
    setSearchTerm(patient.name);
    setIsOpen(false);
    onSelect(patient);
  };

  return (
    <div ref={wrapperRef} style={{ position: 'relative', width: '100%' }}>
      <div style={{ position: 'relative' }}>
        <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          placeholder={placeholder}
          style={{
            width: '100%', padding: '10px 12px 10px 36px',
            border: '1.5px solid var(--border)', borderRadius: '8px',
            fontSize: '13px', color: 'var(--text)', background: 'var(--bg)',
            outline: 'none', transition: 'border-color 0.2s', boxSizing: 'border-box'
          }}
        />
        {isLoading && <span style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', fontSize: '11px', color: 'var(--text-secondary)' }}>Loading...</span>}
      </div>

      {isOpen && (
        <div style={{
          position: 'absolute', top: '100%', left: 0, right: 0, marginTop: '4px',
          background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '8px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.1)', zIndex: 50, maxHeight: '250px', overflowY: 'auto'
        }}>
          {patients.length > 0 ? (
            patients.map(p => (
              <div key={p.id} onClick={() => handleSelect(p)} style={{
                padding: '10px 12px', borderBottom: '1px solid var(--border)', cursor: 'pointer',
                display: 'flex', justifyContent: 'space-between', alignItems: 'center'
              }}>
                <div>
                  <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text)' }}>{p.name}</div>
                  <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>{p.patient_code}</div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: 'var(--text-secondary)' }}>
                  <Phone size={12} /> {p.phone}
                </div>
              </div>
            ))
          ) : (
            debouncedTerm && !isLoading && (
              <div style={{ padding: '12px', textAlign: 'center', color: 'var(--text-secondary)', fontSize: '12px' }}>
                No patients found.
              </div>
            )
          )}
          
          <div onClick={() => { setIsOpen(false); onAddNew(); }} style={{
            padding: '10px 12px', background: 'var(--bg)', cursor: 'pointer',
            display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--primary)',
            fontWeight: 600, fontSize: '13px'
          }}>
            <PlusCircle size={14} /> Add New Patient
          </div>
        </div>
      )}
    </div>
  );
};
