import React, { useState } from 'react';
import { Pill, Search, CheckCircle, FileText } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useGetPendingPrescriptionsQuery, useDispenseMedicinesMutation } from '../../../services/pharmacyApi';

const PharmacyPage = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  
  const { data: prescriptionsData, isLoading, refetch } = useGetPendingPrescriptionsQuery();
  const [dispenseMedicines, { isLoading: isDispensing }] = useDispenseMedicinesMutation();

  const prescriptions = prescriptionsData?.data || [];

  // Group prescriptions by visit/patient to dispense them together
  const groupedPrescriptions = prescriptions.reduce((acc, curr) => {
    if (!curr.visit_id) return acc;
    if (!acc[curr.visit_id]) {
      acc[curr.visit_id] = {
        visit_id: curr.visit_id,
        patient: curr.visit?.patient || {},
        prescriptions: []
      };
    }
    acc[curr.visit_id].prescriptions.push(curr);
    return acc;
  }, {});

  const pendingGroups = Object.values(groupedPrescriptions).filter(group => {
    if (searchTerm) {
      return group.patient.name?.toLowerCase().includes(searchTerm.toLowerCase());
    }
    return true;
  });

  const handleDispense = async (groupId, pIds) => {
    if (window.confirm("Are you sure you want to dispense these medicines and generate an invoice?")) {
      try {
        const res = await dispenseMedicines({ prescription_ids: pIds }).unwrap();
        alert("Medicines dispensed successfully!");
        if (res.data?.invoice_id) {
          navigate(`/app/billing/invoices/${res.data.invoice_id}`);
        } else {
          refetch();
        }
      } catch (err) {
        alert(err.data?.message || "Failed to dispense medicines");
      }
    }
  };

  return (
    <div className="module-page" style={{ padding: '20px', maxWidth: '1200px', margin: '0 auto' }}>
      <div className="module-header" style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '24px', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{ width: '40px', height: '40px', background: 'rgba(59,130,246,0.1)', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#3b82f6' }}>
            <Pill size={20} />
          </div>
          Pending Prescriptions
        </h1>
        <p style={{ color: 'var(--text-secondary)', marginTop: '4px' }}>Dispense medicines and generate pharmacy bills.</p>
      </div>

      <div className="glass-card" style={{ padding: '20px', marginBottom: '24px' }}>
        <div style={{ position: 'relative', maxWidth: '400px' }}>
          <Search size={18} style={{ position: 'absolute', left: '12px', top: '10px', color: 'var(--text-secondary)' }} />
          <input
            type="text"
            placeholder="Search by Patient Name..."
            className="workspace-input"
            style={{ paddingLeft: '38px', width: '100%' }}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div style={{ display: 'grid', gap: '20px' }}>
        {isLoading ? (
          <div>Loading pending prescriptions...</div>
        ) : pendingGroups.length === 0 ? (
          <div className="glass-card" style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)' }}>
            No pending prescriptions to dispense.
          </div>
        ) : (
          pendingGroups.map((group) => (
            <div key={group.visit_id} className="glass-card hover:border-blue-500/30 transition-colors" style={{ padding: '24px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '1px solid var(--border)', paddingBottom: '15px', marginBottom: '15px' }}>
                <div>
                  <h3 style={{ fontSize: '18px', fontWeight: 600, color: 'var(--text-primary)' }}>{group.patient.name}</h3>
                  <div style={{ fontSize: '14px', color: 'var(--text-secondary)', marginTop: '4px' }}>
                    Phone: {group.patient.phone || 'N/A'}
                  </div>
                </div>
                <button
                  onClick={() => handleDispense(group.visit_id, group.prescriptions.map(p => p.id))}
                  disabled={isDispensing}
                  className="cf-btn cf-btn-primary"
                  style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
                >
                  <CheckCircle size={16} />
                  {isDispensing ? 'Processing...' : 'Dispense & Bill'}
                </button>
              </div>

              <table className="data-table" style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                <thead>
                  <tr>
                    <th style={{ padding: '10px', fontSize: '12px', color: 'var(--text-secondary)' }}>Medicine</th>
                    <th style={{ padding: '10px', fontSize: '12px', color: 'var(--text-secondary)' }}>Dosage</th>
                    <th style={{ padding: '10px', fontSize: '12px', color: 'var(--text-secondary)' }}>Frequency</th>
                    <th style={{ padding: '10px', fontSize: '12px', color: 'var(--text-secondary)' }}>Duration</th>
                    <th style={{ padding: '10px', fontSize: '12px', color: 'var(--text-secondary)' }}>Qty</th>
                  </tr>
                </thead>
                <tbody>
                  {group.prescriptions.map(p => (
                    <tr key={p.id}>
                      <td style={{ padding: '10px', fontSize: '14px', fontWeight: 500 }}>{p.medicine?.name || 'Unknown'}</td>
                      <td style={{ padding: '10px', fontSize: '14px' }}>{p.dosage}</td>
                      <td style={{ padding: '10px', fontSize: '14px' }}>{p.frequency}</td>
                      <td style={{ padding: '10px', fontSize: '14px' }}>{p.duration}</td>
                      <td style={{ padding: '10px', fontSize: '14px', fontWeight: 600 }}>{p.quantity || 1}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default PharmacyPage;
