import React, { useState } from 'react';
import { X, FlaskConical, Printer, Check, CheckCircle2, AlertCircle } from 'lucide-react';
import { useGetPatientLabOrdersQuery, useUploadReportMutation } from '../../../services/labApi';
import CFButton from '../../../components/atoms/CFButton';

const LabRequisitionsDrawer = ({ isOpen, onClose, patientId, patientName }) => {
  const { data: response, isLoading } = useGetPatientLabOrdersQuery(patientId, { skip: !patientId || !isOpen });

  const [uploadReport] = useUploadReportMutation();
  const [uploadingId, setUploadingId] = useState(null);

  const orders = response?.data || [];
  
  const requestedOrders = orders.filter(o => o.status === 'REQUESTED');
  const otherOrders = orders.filter(o => o.status !== 'REQUESTED');

  const handlePrint = (order) => {
    alert(`Printing Requisition for ${order.lab_test?.name}...`);
  };

  const handleUploadClick = (id) => {
    const fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.accept = 'application/pdf,image/*';
    fileInput.onchange = async (e) => {
      if (e.target.files.length > 0) {
        setUploadingId(id);
        setTimeout(async () => {
          try {
            await uploadReport({ id, report_file: `/uploads/mock_report_${Date.now()}.pdf` }).unwrap();
          } catch (err) {
            alert("Failed to upload report");
          } finally {
            setUploadingId(null);
          }
        }, 1000);
      }
    };
    fileInput.click();
  };

  if (!isOpen) return null;

  return (
    <div style={{
      position: 'fixed', top: 0, right: 0, bottom: 0, width: '450px',
      background: 'var(--bg)', boxShadow: '-5px 0 25px rgba(0,0,0,0.1)',
      zIndex: 1000, display: 'flex', flexDirection: 'column',
      transform: isOpen ? 'translateX(0)' : 'translateX(100%)',
      transition: 'transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
      borderLeft: '1px solid var(--border)'
    }}>
      <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--surface)' }}>
        <div>
          <h2 style={{ margin: 0, fontSize: '18px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <FlaskConical size={20} style={{ color: 'var(--primary)' }} />
            Lab Requisitions
          </h2>
          <p style={{ margin: '4px 0 0', fontSize: '13px', color: 'var(--text-secondary)' }}>{patientName}</p>
        </div>
        <button onClick={onClose} style={{ background: 'var(--surface-hover)', border: 'none', width: '32px', height: '32px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'var(--text)' }}>
          <X size={18} />
        </button>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: '24px' }}>
        {isLoading ? (
          <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>Loading...</div>
        ) : (
          <>
            <h3 style={{ fontSize: '14px', fontWeight: 700, marginBottom: '16px', color: 'var(--text)' }}>Pending Requests</h3>
            {requestedOrders.length === 0 ? (
              <div style={{ padding: '24px', textAlign: 'center', background: 'var(--surface)', borderRadius: '12px', border: '1px solid var(--border)', color: 'var(--text-secondary)' }}>
                No pending requests.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {requestedOrders.map(order => (
                  <div key={order.id} style={{ border: '1px solid var(--border)', borderRadius: '12px', padding: '16px', background: 'var(--surface)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                      <div>
                        <h4 style={{ margin: 0, fontSize: '14px', fontWeight: 600 }}>{order.lab_test?.name}</h4>
                        {order.remarks && <p style={{ margin: '4px 0 0', fontSize: '12px', color: 'var(--text-secondary)' }}>Note: {order.remarks}</p>}
                      </div>
                      <span style={{ padding: '4px 8px', borderRadius: '20px', background: 'var(--surface-hover)', fontSize: '11px', fontWeight: 600, color: 'var(--text)' }}>
                        {order.status}
                      </span>
                    </div>

                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button 
                        onClick={() => handlePrint(order)}
                        style={{ flex: 1, padding: '8px', background: 'transparent', border: '1px solid var(--border)', color: 'var(--text)', borderRadius: '8px', fontWeight: 600, fontSize: '12px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
                      >
                        <Printer size={14} /> Print Requisition
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <h3 style={{ fontSize: '14px', fontWeight: 700, margin: '32px 0 16px', color: 'var(--text)' }}>In-Progress & Completed</h3>
            {otherOrders.length === 0 ? (
              <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>No other records.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {otherOrders.map(order => (
                  <div key={order.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px', border: '1px solid var(--border)', borderRadius: '10px', background: 'var(--surface)' }}>
                    <div>
                      <h4 style={{ margin: 0, fontSize: '13px', fontWeight: 600 }}>{order.lab_test?.name}</h4>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '4px' }}>
                        <span style={{ fontSize: '11px', fontWeight: 600, color: order.status === 'COMPLETED' ? '#10b981' : 'var(--primary)' }}>
                          {order.status.replace('_', ' ')}
                        </span>
                      </div>
                    </div>
                    {/* Allow external report upload if it's not internal and completed */}
                    {(order.status !== 'COMPLETED' && order.status !== 'REPORT_UPLOADED') && (
                       <button 
                       onClick={() => handleUploadClick(order.id)}
                       disabled={uploadingId === order.id}
                       style={{ padding: '6px 12px', background: 'var(--surface-hover)', border: 'none', borderRadius: '6px', fontSize: '11px', fontWeight: 600, cursor: 'pointer', color: 'var(--text)' }}>
                         {uploadingId === order.id ? 'Uploading...' : 'Upload External'}
                       </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default LabRequisitionsDrawer;
