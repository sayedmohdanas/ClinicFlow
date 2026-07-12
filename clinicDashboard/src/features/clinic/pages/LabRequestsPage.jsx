import React, { useState } from 'react';
import { Search, CheckCircle, FileText, FlaskConical } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { 
  useGetPendingOrdersQuery, 
  useCollectSampleMutation, 
  useProcessTestMutation, 
  useGenerateLabInvoiceMutation,
  useUploadReportMutation 
} from '../../../services/labApi';

const LabRequestsPage = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [reportRemarks, setReportRemarks] = useState('');
  const [reportValue, setReportValue] = useState('');
  const [generatingVisitId, setGeneratingVisitId] = useState(null);
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [filterDate, setFilterDate] = useState('');

  React.useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(searchTerm);
    }, 500);
    return () => clearTimeout(handler);
  }, [searchTerm]);
  
  const { data: ordersData, isLoading, refetch } = useGetPendingOrdersQuery({ search: debouncedSearch, date: filterDate });
  const [collectSample, { isLoading: isCollecting }] = useCollectSampleMutation();
  const [processTest, { isLoading: isProcessing }] = useProcessTestMutation();
  const [generateInvoice, { isLoading: isGenerating }] = useGenerateLabInvoiceMutation();
  const [uploadReport, { isLoading: isUploading }] = useUploadReportMutation();

  const orders = ordersData?.data || [];

  const groupedOrders = orders.reduce((acc, curr) => {
    if (!curr.visit_id) return acc;
    if (!acc[curr.visit_id]) {
      acc[curr.visit_id] = {
        visit_id: curr.visit_id,
        patient: curr.visit?.patient || {},
        orders: []
      };
    }
    acc[curr.visit_id].orders.push(curr);
    return acc;
  }, {});

  const pendingGroups = Object.values(groupedOrders).sort((a, b) => new Date(b.orders[0].createdAt) - new Date(a.orders[0].createdAt));

  const handleCollectSample = async (id) => {
    try {
      await collectSample(id).unwrap();
    } catch (err) {
      alert(err.data?.message || "Failed to collect sample");
    }
  };

  const handleProcessTest = async (id) => {
    try {
      await processTest(id).unwrap();
    } catch (err) {
      alert(err.data?.message || "Failed to process test");
    }
  };

  const handleGenerateInvoice = async (groupId, orderIds) => {
    if (window.confirm("Generate lab invoice for collected samples?")) {
      setGeneratingVisitId(groupId);
      try {
        const res = await generateInvoice({ lab_order_ids: orderIds }).unwrap();
        alert("Lab Invoice generated successfully!");
        if (res.data?.invoice_id) {
          navigate(`/app/billing/invoices/${res.data.invoice_id}`);
        } else {
          refetch();
        }
      } catch (err) {
        alert(err.data?.message || "Failed to generate invoice");
      } finally {
        setGeneratingVisitId(null);
      }
    }
  };

  const handleOpenReportModal = (order) => {
    setSelectedOrder(order);
    setReportRemarks('');
    setReportValue('');
    setReportModalOpen(true);
  };

  const handleUploadReport = async (e) => {
    e.preventDefault();
    if (!selectedOrder) return;
    try {
      await uploadReport({ id: selectedOrder.id, remarks: reportRemarks, result_value: reportValue }).unwrap();
      alert("Report uploaded successfully!");
      setReportModalOpen(false);
      setSelectedOrder(null);
    } catch (err) {
      alert(err.data?.message || "Failed to upload report");
    }
  };

  return (
    <div className="module-page" style={{ padding: '20px', maxWidth: '1200px', margin: '0 auto' }}>
      <div className="module-header" style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '24px', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{ width: '40px', height: '40px', background: 'rgba(59,130,246,0.1)', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#3b82f6' }}>
            <FlaskConical size={20} />
          </div>
          Lab Requests
        </h1>
        <p style={{ color: 'var(--text-secondary)', marginTop: '4px' }}>Manage lab samples, processing, and billing.</p>
      </div>

      <div className="glass-card" style={{ padding: '20px', marginBottom: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 16px', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '12px', flex: 1, maxWidth: '400px' }}>
              <Search size={18} color="var(--text-secondary)" />
              <input 
                type="text" 
                placeholder="Search by Patient Name..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{ border: 'none', outline: 'none', background: 'transparent', width: '100%', fontSize: '14px', color: 'var(--text)' }}
              />
            </div>
            <input 
              type="date"
              value={filterDate}
              onChange={(e) => setFilterDate(e.target.value)}
              style={{ padding: '10px 16px', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '12px', fontSize: '14px', color: 'var(--text)', outline: 'none' }}
            />
          </div>
        </div>

      <div style={{ display: 'grid', gap: '20px' }}>
        {isLoading ? (
          <div>Loading lab requests...</div>
        ) : pendingGroups.length === 0 ? (
          <div className="glass-card" style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)' }}>
            No pending lab requests.
          </div>
        ) : (
          pendingGroups.map((group) => {
            const allCollected = group.orders.every(o => o?.status !== 'REQUESTED');
            const canBill = group.orders.some(o => o?.status === 'SAMPLE_COLLECTED' && !o?.is_billed); // must all be collected, but we pass IDs
            const billableIds = group.orders.filter(o => o?.status === 'SAMPLE_COLLECTED' && !o?.is_billed).map(o => o?.id);

            return (
              <div key={group.visit_id} className="glass-card hover:border-blue-500/30 transition-colors" style={{ padding: '24px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '1px solid var(--border)', paddingBottom: '15px', marginBottom: '15px' }}>
                  <div>
                    <h3 style={{ fontSize: '18px', fontWeight: 600, color: 'var(--text-primary)' }}>{group?.patient?.name || 'Unknown Patient'}</h3>
                    <div style={{ fontSize: '14px', color: 'var(--text-secondary)', marginTop: '4px', display: 'flex', gap: '12px', alignItems: 'center' }}>
                      <span>Phone: {group?.patient?.phone || 'N/A'}</span>
                      <span style={{ fontSize: '12px', color: '#9ca3af' }}>•</span>
                      <span>Requested: {new Date(group.orders[0]?.createdAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</span>
                      {group.orders[0]?.visit?.doctor?.name && (
                        <>
                          <span style={{ fontSize: '12px', color: '#9ca3af' }}>•</span>
                          <span>Dr. {group.orders[0].visit.doctor.name}</span>
                        </>
                      )}
                    </div>
                  </div>
                  {allCollected && billableIds.length > 0 && (
                    <button
                      onClick={() => handleGenerateInvoice(group.visit_id, billableIds)}
                      disabled={isGenerating && generatingVisitId === group.visit_id}
                      className="cf-btn cf-btn-primary"
                      style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
                    >
                      <FileText size={16} />
                      {isGenerating && generatingVisitId === group.visit_id ? 'Generating...' : 'Generate Bill'}
                    </button>
                  )}
                </div>

                <table className="data-table" style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                  <thead>
                    <tr>
                      <th style={{ padding: '10px', fontSize: '12px', color: 'var(--text-secondary)' }}>Test Name</th>
                      <th style={{ padding: '10px', fontSize: '12px', color: 'var(--text-secondary)', textAlign: 'center' }}>Status</th>
                      <th style={{ padding: '10px', fontSize: '12px', color: 'var(--text-secondary)', textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {group.orders.map(o => (
                      <tr key={o.id} style={{ borderBottom: '1px solid var(--border)' }}>
                        <td style={{ padding: '10px', fontSize: '14px', fontWeight: 500 }}>{o.lab_test?.name || 'Unknown'}</td>
                        <td style={{ padding: '10px', fontSize: '14px', textAlign: 'center' }}>
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                            <span style={{ 
                              padding: '4px 10px', borderRadius: '20px', fontSize: '12px', fontWeight: 600, 
                              background: (o?.status === 'REQUESTED') ? '#fee2e2' : o?.status === 'SAMPLE_COLLECTED' ? '#fef3c7' : '#e0e7ff',
                              color: (o?.status === 'REQUESTED') ? '#991b1b' : o?.status === 'SAMPLE_COLLECTED' ? '#92400e' : '#3730a3'
                            }}>
                              {o?.status?.replace('_', ' ') || 'UNKNOWN'}
                            </span>
                            {o?.is_billed && o?.invoice_status === 'PAID' && (
                              <span style={{ fontSize: '11px', fontWeight: 600, color: '#10b981', background: '#d1fae5', padding: '2px 6px', borderRadius: '4px' }}>Paid</span>
                            )}
                            {o?.is_billed && o?.invoice_status !== 'PAID' && (
                              <span style={{ fontSize: '11px', fontWeight: 600, color: '#991b1b', background: '#fee2e2', padding: '2px 6px', borderRadius: '4px' }}>Unpaid Bill</span>
                            )}
                          </div>
                        </td>
                        <td style={{ padding: '10px', textAlign: 'right' }}>
                          {(o?.status === 'REQUESTED') && (
                            <button onClick={() => handleCollectSample(o.id)} disabled={isCollecting} className="cf-btn cf-btn-secondary" style={{ padding: '4px 12px', fontSize: '12px' }}>
                              Collect Sample
                            </button>
                          )}
                          {o?.status === 'SAMPLE_COLLECTED' && !o?.is_billed && (
                            <button onClick={() => handleProcessTest(o.id)} disabled={isProcessing} className="cf-btn cf-btn-secondary" style={{ padding: '4px 12px', fontSize: '12px' }}>
                              Process Test
                            </button>
                          )}
                          {o?.status === 'SAMPLE_COLLECTED' && o?.is_billed && o?.invoice_status !== 'PAID' && (
                            <button onClick={() => navigate(`/app/billing/invoices/${o.invoice_id}`)} className="cf-btn cf-btn-primary" style={{ padding: '4px 12px', fontSize: '12px', background: '#10b981', color: 'white', border: 'none' }}>
                              Pay Bill
                            </button>
                          )}
                          {o?.status === 'SAMPLE_COLLECTED' && o?.is_billed && o?.invoice_status === 'PAID' && (
                            <button onClick={() => handleProcessTest(o.id)} disabled={isProcessing} className="cf-btn cf-btn-secondary" style={{ padding: '4px 12px', fontSize: '12px' }}>
                              Process Test
                            </button>
                          )}
                          {o?.status === 'IN_PROGRESS' && (
                            <button onClick={() => handleOpenReportModal(o)} className="cf-btn cf-btn-primary" style={{ padding: '4px 12px', fontSize: '12px' }}>
                              Upload Report
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          })
        )}
      </div>

      {reportModalOpen && (
        <div className="modal-overlay" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div className="glass-card" style={{ width: '400px', padding: '24px', position: 'relative' }}>
            <h3 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '20px' }}>Upload Report: {selectedOrder?.lab_test?.name}</h3>
            <form onSubmit={handleUploadReport}>
              <div style={{ marginBottom: '15px' }}>
                <label className="workspace-label">Result Value</label>
                <input type="text" className="workspace-input" value={reportValue} onChange={e => setReportValue(e.target.value)} required />
              </div>
              <div style={{ marginBottom: '20px' }}>
                <label className="workspace-label">Remarks</label>
                <textarea className="workspace-input" value={reportRemarks} onChange={e => setReportRemarks(e.target.value)} rows="3" />
              </div>
              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                <button type="button" onClick={() => setReportModalOpen(false)} className="cf-btn cf-btn-secondary">Cancel</button>
                <button type="submit" disabled={isUploading} className="cf-btn cf-btn-primary">Complete Test</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default LabRequestsPage;
