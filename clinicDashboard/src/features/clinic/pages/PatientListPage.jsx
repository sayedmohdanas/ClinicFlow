import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Users, UserPlus, Search, Filter, User, 
  Trash2, Eye, Calendar, ArrowRight, 
  Mail, Phone, FileText, PlusCircle, AlertCircle, X, RefreshCw
} from 'lucide-react';
import { useGetPatientsQuery } from '../../../services/patientApi';

const STAT_CARD_STYLE = {
  flex: 1,
  minWidth: '200px',
  padding: '20px',
  borderRadius: '16px',
  display: 'flex',
  alignItems: 'center',
  gap: '16px',
};

export const PatientListPage = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [genderFilter, setGenderFilter] = useState('All');
  const [bloodFilter, setBloodFilter] = useState('All');

  const { data: response, isLoading: loading, error, refetch } = useGetPatientsQuery();
  const patients = response?.data || [];

  // Search & Filter logic
  const filteredPatients = useMemo(() => {
    return patients.filter(p => {
      const matchesSearch = 
        `${p.name}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.patient_code?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.phone?.includes(searchTerm) ||
        (p.email && p.email.toLowerCase().includes(searchTerm.toLowerCase()));

      const matchesGender = genderFilter === 'All' || p.gender === genderFilter;
      const patientBlood = p.medical_summary?.blood_group || null;
      const matchesBlood = bloodFilter === 'All' || patientBlood === bloodFilter;

      return matchesSearch && matchesGender && matchesBlood;
    });
  }, [patients, searchTerm, genderFilter, bloodFilter]);

  // Vitals stats calculation
  const stats = useMemo(() => {
    const total = patients.length;
    const male = patients.filter(p => p.gender === 'Male').length;
    const female = patients.filter(p => p.gender === 'Female').length;
    const thisMonth = patients.filter(p => {
      const d = new Date(p.createdAt);
      const now = new Date();
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    }).length;
    return { total, thisMonth, male, female };
  }, [patients]);

  const calculateAge = (dobString) => {
    if (!dobString) return '?';
    const birthday = new Date(dobString);
    const today = new Date();
    return today.getFullYear() - birthday.getFullYear();
  };

  return (
    <div className="module-container fade-in" style={{ padding: '24px' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 700, margin: 0 }}>Patient Registry</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px', margin: '4px 0 0' }}>
            View, search, filter, and manage all registered patients and their medical files.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button onClick={refetch} style={{ padding: '8px 12px', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '10px', cursor: 'pointer', color: 'var(--text-secondary)' }} title="Refresh">
            <RefreshCw size={18} />
          </button>
          <button 
            onClick={() => navigate('/app/patients/queue')}
            className="cf-btn cf-btn-primary" 
            style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 18px', borderRadius: '10px', fontWeight: 600 }}
          >
            <UserPlus size={16} /> Quick Add to Queue
          </button>
        </div>
      </div>

      {/* KPI Stats Row */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '20px', marginBottom: '24px' }}>
        <div className="card glass hover-card" style={STAT_CARD_STYLE}>
          <div style={{ padding: '12px', borderRadius: '12px', background: 'rgba(99, 102, 241, 0.1)', color: 'var(--primary)' }}>
            <Users size={22} />
          </div>
          <div>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', margin: 0 }}>Total Registered</p>
            <h3 style={{ fontSize: '24px', fontWeight: 700, margin: '4px 0 0' }}>{stats.total} Patients</h3>
          </div>
        </div>

        <div className="card glass hover-card" style={STAT_CARD_STYLE}>
          <div style={{ padding: '12px', borderRadius: '12px', background: 'rgba(16, 185, 129, 0.1)', color: '#10b981' }}>
            <PlusCircle size={22} />
          </div>
          <div>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', margin: 0 }}>New This Month</p>
            <h3 style={{ fontSize: '24px', fontWeight: 700, margin: '4px 0 0' }}>{stats.thisMonth} Added</h3>
          </div>
        </div>

        <div className="card glass hover-card" style={STAT_CARD_STYLE}>
          <div style={{ padding: '12px', borderRadius: '12px', background: 'rgba(59, 130, 246, 0.1)', color: '#3b82f6' }}>
            <Users size={22} />
          </div>
          <div>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', margin: 0 }}>Demographics (M / F)</p>
            <h3 style={{ fontSize: '24px', fontWeight: 700, margin: '4px 0 0' }}>{stats.male} M / {stats.female} F</h3>
          </div>
        </div>
      </div>

      {/* Search and Filters panel */}
      <div className="card glass" style={{ padding: '20px', borderRadius: '16px', marginBottom: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'center' }}>
          {/* Search box */}
          <div style={{ position: 'relative', flex: 2, minWidth: '280px' }}>
            <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
            <input
              type="text"
              placeholder="Search by name, code, phone, or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{
                width: '100%',
                padding: '10px 16px 10px 40px',
                borderRadius: '10px',
                border: '1px solid var(--border)',
                background: 'var(--bg)',
                color: 'var(--text)',
                fontSize: '14px',
                outline: 'none',
                boxSizing: 'border-box'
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

          {/* Gender Filter */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1, minWidth: '150px' }}>
            <Filter size={14} style={{ color: 'var(--text-secondary)' }} />
            <select
              value={genderFilter}
              onChange={(e) => setGenderFilter(e.target.value)}
              style={{
                width: '100%',
                padding: '10px 14px',
                borderRadius: '10px',
                border: '1px solid var(--border)',
                background: 'var(--bg)',
                color: 'var(--text)',
                fontSize: '14px',
                outline: 'none',
                cursor: 'pointer'
              }}
            >
              <option value="All">All Genders</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
          </div>

          {/* Blood Group Filter */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1, minWidth: '150px' }}>
            <Filter size={14} style={{ color: 'var(--text-secondary)' }} />
            <select
              value={bloodFilter}
              onChange={(e) => setBloodFilter(e.target.value)}
              style={{
                width: '100%',
                padding: '10px 14px',
                borderRadius: '10px',
                border: '1px solid var(--border)',
                background: 'var(--bg)',
                color: 'var(--text)',
                fontSize: '14px',
                outline: 'none',
                cursor: 'pointer'
              }}
            >
              <option value="All">All Blood Groups</option>
              {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(b => (
                <option key={b} value={b}>{b}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Patient Grid / Table */}
      <div className="card glass" style={{ borderRadius: '16px', overflow: 'hidden' }}>
        {loading ? (
          <div style={{ padding: '60px', textAlign: 'center', color: 'var(--text-secondary)' }}>Loading patients...</div>
        ) : error ? (
          <div style={{ padding: '60px', textAlign: 'center', color: '#dc2626' }}>Failed to load patients.</div>
        ) : filteredPatients.length === 0 ? (
          <div style={{ padding: '48px', textAlign: 'center' }}>
            <AlertCircle size={44} style={{ color: 'var(--text-secondary)', marginBottom: '12px' }} />
            <h3 style={{ margin: 0, fontWeight: 600 }}>No patients found</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginTop: '6px' }}>Try resetting search filters or register a new patient profile.</p>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="reports-table" style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '800px' }}>
              <thead>
                <tr style={{ background: 'var(--bg)' }}>
                  <th style={{ padding: '14px 20px', fontSize: '12px', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>ID</th>
                  <th style={{ padding: '14px 20px', fontSize: '12px', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Patient Name</th>
                  <th style={{ padding: '14px 20px', fontSize: '12px', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Contact Details</th>
                  <th style={{ padding: '14px 20px', fontSize: '12px', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Gender / Age</th>
                  <th style={{ padding: '14px 20px', fontSize: '12px', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Blood Group</th>
                  <th style={{ padding: '14px 20px', fontSize: '12px', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Reg Date</th>
                  <th style={{ padding: '14px 20px', fontSize: '12px', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredPatients.map((p) => (
                  <tr key={p.id} style={{ borderBottom: '1px solid var(--border)' }}>
                    <td style={{ padding: '14px 20px', fontWeight: 700, color: 'var(--primary)' }}>{p.patient_code}</td>
                    <td style={{ padding: '14px 20px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div className="patient-avatar" style={{ width: '32px', height: '32px', fontSize: '13px', background: 'var(--primary-glow)', color: 'var(--primary)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700 }}>
                          {p.name.split(' ').map(n=>n[0]).join('').substring(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <span style={{ fontWeight: 600, fontSize: '14px', display: 'block' }}>{p.name}</span>
                          {p.address && <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>{p.address}</span>}
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: '14px 20px' }}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', fontSize: '13px' }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <Phone size={12} style={{ color: 'var(--text-secondary)' }} /> {p.phone}
                        </span>
                        {p.email && (
                          <span style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-secondary)' }}>
                            <Mail size={12} /> {p.email}
                          </span>
                        )}
                      </div>
                    </td>
                    <td style={{ padding: '14px 20px', fontSize: '13.5px' }}>
                      {p.gender} · {calculateAge(p.date_of_birth)} Yrs
                    </td>
                    <td style={{ padding: '14px 20px' }}>
                      {p.medical_summary?.blood_group ? (
                        <span style={{ 
                          fontSize: '12px', 
                          fontWeight: 700, 
                          padding: '2px 8px', 
                          borderRadius: '8px', 
                          background: 'rgba(239, 68, 68, 0.08)', 
                          color: '#ef4444' 
                        }}>
                          {p.medical_summary.blood_group}
                        </span>
                      ) : '-'}
                    </td>
                    <td style={{ padding: '14px 20px', fontSize: '13px', color: 'var(--text-secondary)' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <Calendar size={13} /> {new Date(p.createdAt).toLocaleDateString()}
                      </div>
                    </td>
                    <td style={{ padding: '14px 20px', textAlign: 'right' }}>
                      <button 
                        onClick={() => navigate(`/app/patients/${p.id}`)}
                        style={{ 
                          background: 'rgba(99, 102, 241, 0.1)', 
                          border: 'none', 
                          color: 'var(--primary)', 
                          padding: '6px 12px', 
                          borderRadius: '8px', 
                          fontSize: '12px', 
                          fontWeight: 600, 
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px'
                        }}
                        title="Open Patient Chart"
                      >
                        <User size={13} /> Open Chart
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default PatientListPage;
