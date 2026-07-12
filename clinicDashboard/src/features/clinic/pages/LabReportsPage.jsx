import React, { useState } from 'react';
import { FileText, Search, Plus, Download, Eye, Upload } from 'lucide-react';
import { useGetAllReportsQuery, useUploadReportMutation } from '../../../services/labApi';

const documentTypes = [
  "All Reports"
];

const LabReportsPage = () => {
  const [filterType, setFilterType] = useState("All Reports");
  const [searchPatient, setSearchPatient] = useState("");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [isUploadModalOpen, setUploadModalOpen] = useState(false);
  const [reportFile, setReportFile] = useState(null);

  const { data: reportsData, isLoading, refetch } = useGetAllReportsQuery();
  const [uploadReport] = useUploadReportMutation();

  const reports = reportsData?.data || [];

  const filteredDocs = reports.filter(doc => {
    if (filterType !== "All Reports") return false;
    if (searchPatient) {
      const pName = doc.visit?.patient?.name || "";
      if (!pName.toLowerCase().includes(searchPatient.toLowerCase())) return false;
    }
    return true;
  });

  const handleUploadClick = (order) => {
    setSelectedOrder(order);
    setUploadModalOpen(true);
  };

  const handleUploadSubmit = async (e) => {
    e.preventDefault();
    if (!selectedOrder) return;
    try {
      await uploadReport({ 
        id: selectedOrder.id, 
        remarks: "Report Uploaded from Medical Module",
        report_file: reportFile || "dummy-report.pdf", // Use dummy file string for now if file logic not yet implemented
        report_source: "CLINIC" // Or removed entirely, we just upload to the system
      }).unwrap();
      alert("Report uploaded successfully");
      setUploadModalOpen(false);
      setSelectedOrder(null);
      setReportFile(null);
      refetch();
    } catch (error) {
      alert(error?.data?.message || "Error uploading report");
    }
  };

  const getBackendUrl = (url) => {
    if (!url) return "#";
    if (url.startsWith('http')) return url;
    const baseUrl = import.meta.env.VITE_API_URL?.replace('/api/v1', '') || 'http://localhost:5000';
    return `${baseUrl}${url}`;
  };

  return (
    <div className="module-page" style={{ padding: '20px', maxWidth: '1200px', margin: '0 auto' }}>
      <div className="module-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ width: '40px', height: '40px', background: 'rgba(59,130,246,0.1)', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#3b82f6' }}>
              <FileText size={20} />
            </div>
            Lab Reports
          </h1>
          <p style={{ color: 'var(--text-secondary)', marginTop: '4px' }}>Global repository for viewing completed test results.</p>
        </div>
      </div>

      <div className="glass-card" style={{ padding: '20px', display: 'flex', gap: '15px', marginBottom: '24px', flexWrap: 'wrap' }}>
        <div style={{ flex: '1 1 300px', position: 'relative' }}>
          <Search size={18} style={{ position: 'absolute', left: '12px', top: '10px', color: 'var(--text-secondary)' }} />
          <input
            type="text"
            placeholder="Search by Patient Name..."
            className="workspace-input"
            style={{ paddingLeft: '38px', width: '100%' }}
            value={searchPatient}
            onChange={(e) => setSearchPatient(e.target.value)}
          />
        </div>
        <div style={{ flex: '0 1 200px' }}>
          <select
            className="workspace-input"
            style={{ width: '100%' }}
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
          >
            {documentTypes.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
      </div>

      <div className="glass-card" style={{ padding: '0', overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table className="data-table" style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ background: 'rgba(0,0,0,0.02)', borderBottom: '1px solid var(--border)' }}>
                <th style={{ padding: '15px 20px', fontWeight: 600, color: 'var(--text-secondary)', fontSize: '13px' }}>Patient</th>
                <th style={{ padding: '15px 20px', fontWeight: 600, color: 'var(--text-secondary)', fontSize: '13px' }}>Test Name</th>
                <th style={{ padding: '15px 20px', fontWeight: 600, color: 'var(--text-secondary)', fontSize: '13px' }}>Date Completed</th>
                <th style={{ padding: '15px 20px', fontWeight: 600, color: 'var(--text-secondary)', fontSize: '13px', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr><td colSpan="5" style={{ padding: '40px 20px', textAlign: 'center' }}>Loading reports...</td></tr>
              ) : filteredDocs.length === 0 ? (
                <tr><td colSpan="5" style={{ padding: '40px 20px', textAlign: 'center', color: 'var(--text-secondary)' }}>No reports available.</td></tr>
              ) : (
                filteredDocs.map((doc) => (
                  <tr key={doc.id} style={{ borderBottom: '1px solid var(--border)' }} className="hover:bg-gray-50/50">
                    <td style={{ padding: '15px 20px', fontSize: '14px', fontWeight: 500 }}>
                      {doc.visit?.patient?.name}
                    </td>
                    <td style={{ padding: '15px 20px', fontSize: '14px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <FileText size={16} style={{ color: 'var(--primary)' }} />
                        {doc.lab_test?.name}
                      </div>
                    </td>
                    <td style={{ padding: '15px 20px', fontSize: '14px' }}>
                      {new Date(doc.updated_at || doc.created_at).toLocaleDateString('en-GB')}
                    </td>
                    <td style={{ padding: '15px 20px', textAlign: 'right' }}>
                      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                        {doc.report_file ? (
                          <>
                            <a href={getBackendUrl(doc.report_file)} target="_blank" rel="noopener noreferrer" className="btn-icon" title="View">
                              <Eye size={16} />
                            </a>
                            <a href={getBackendUrl(doc.report_file)} download className="btn-icon" title="Download">
                              <Download size={16} />
                            </a>
                          </>
                        ) : (
                          <button onClick={() => handleUploadClick(doc)} className="btn-icon text-blue-500 hover:text-blue-700" title="Upload Report">
                            <Upload size={16} />
                          </button>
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

      {isUploadModalOpen && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div style={{ background: 'white', padding: '24px', borderRadius: '12px', width: '400px', maxWidth: '90%' }}>
            <h3 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '16px' }}>Upload Report for {selectedOrder?.lab_test?.name}</h3>
            <form onSubmit={handleUploadSubmit}>
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '14px', marginBottom: '8px', color: 'var(--text-secondary)' }}>Report File URL or Name (Placeholder)</label>
                <input
                  type="text"
                  className="workspace-input"
                  style={{ width: '100%' }}
                  value={reportFile || ''}
                  onChange={(e) => setReportFile(e.target.value)}
                  placeholder="dummy-file.pdf"
                />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                <button type="button" onClick={() => setUploadModalOpen(false)} style={{ padding: '8px 16px', border: '1px solid var(--border)', borderRadius: '6px', background: 'transparent' }}>Cancel</button>
                <button type="submit" className="cf-btn cf-btn-primary">Upload</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default LabReportsPage;
