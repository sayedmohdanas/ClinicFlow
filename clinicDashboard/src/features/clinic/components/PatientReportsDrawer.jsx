import React, { useState } from 'react';
import { X, Search, FileText, Download, Eye, Plus, File, Trash2, Calendar } from 'lucide-react';
import { useGetDocumentsQuery, useDeleteDocumentMutation } from '../../../services/documentApi';
import UploadDocumentModal from './UploadDocumentModal';
import DocumentViewerModal from './DocumentViewerModal';

const documentTypes = [
  "All Types", "Blood Test", "Urine Test", "X-Ray", "ECG", "CT Scan",
  "MRI", "Ultrasound", "Prescription", "Referral Letter", "Other"
];

const PatientReportsDrawer = ({ isOpen, onClose, patientId }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('All Types');
  const [isUploadModalOpen, setUploadModalOpen] = useState(false);
  const [viewerConfig, setViewerConfig] = useState({ isOpen: false, url: null, name: '', type: '' });

  const { data: documentsData, isLoading } = useGetDocumentsQuery({ patient_id: patientId }, { skip: !patientId || !isOpen });
  const [deleteDocument] = useDeleteDocumentMutation();

  const documents = documentsData?.data || [];

  const filteredDocs = documents.filter(doc => {
    if (filterType !== "All Types" && doc.document_type !== filterType) return false;
    if (searchQuery) {
      const name = doc.document_name || "";
      if (!name.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    }
    return true;
  });

  const getBackendUrl = (url) => {
    const baseUrl = import.meta.env.VITE_API_URL?.replace('/api/v1', '') || 'http://localhost:5000';
    return `${baseUrl}${url}`;
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this report?")) {
      try {
        await deleteDocument(id).unwrap();
      } catch (err) {
        alert("Failed to delete document.");
      }
    }
  };

  const openViewer = (doc) => {
    setViewerConfig({
      isOpen: true,
      url: getBackendUrl(doc.file_url),
      name: doc.document_name,
      type: doc.document_type
    });
  };

  return (
    <>
      {/* Drawer Overlay */}
      {isOpen && (
        <div
          style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.4)', zIndex: 900 }}
          onClick={onClose}
        />
      )}

      {/* Drawer Container */}
      <div
        style={{
          position: 'fixed', top: 0, right: isOpen ? 0 : '-400px', bottom: 0, width: '400px',
          background: 'var(--surface)', borderLeft: '1px solid var(--border)', zIndex: 950,
          transition: 'right 0.3s ease', display: 'flex', flexDirection: 'column',
          boxShadow: '-4px 0 15px rgba(0,0,0,0.1)'
        }}
      >
        {/* Header */}
        <div style={{ padding: '20px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--bg)' }}>
          <h2 style={{ margin: 0, fontSize: '18px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <FileText size={20} style={{ color: 'var(--primary)' }} />
            Patient Reports
          </h2>
          <button onClick={onClose} className="btn-icon">
            <X size={20} />
          </button>
        </div>

        {/* Toolbar (Search, Filter, Upload) */}
        <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)' }}>
          <button
            className="cf-btn cf-btn-primary"
            style={{ width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px', marginBottom: '16px' }}
            onClick={() => setUploadModalOpen(true)}
          >
            <Plus size={16} /> Upload New Report
          </button>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ position: 'relative' }}>
              <Search size={16} style={{ position: 'absolute', left: '12px', top: '10px', color: 'var(--text-secondary)' }} />
              <input
                type="text"
                placeholder="Search report name..."
                className="workspace-input"
                style={{ paddingLeft: '36px', width: '100%' }}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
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

        {/* Reports List */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '20px', background: 'var(--bg)' }}>
          {isLoading ? (
            <p style={{ textAlign: 'center', color: 'var(--text-secondary)', marginTop: '20px' }}>Loading reports...</p>
          ) : filteredDocs.length === 0 ? (
            <div style={{ textAlign: 'center', color: 'var(--text-secondary)', marginTop: '40px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
              <File size={32} style={{ opacity: 0.5 }} />
              <p>No reports available.</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {filteredDocs.map(doc => (
                <div key={doc.id} style={{ padding: '16px', background: 'var(--surface)', borderRadius: '12px', border: '1px solid var(--border)', boxShadow: '0 2px 8px rgba(0,0,0,0.02)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                    <div>
                      <h4 style={{ margin: '0 0 4px 0', fontSize: '14px', fontWeight: 600, color: 'var(--text)' }}>{doc.document_name}</h4>
                      <span className="badge" style={{ display: 'inline-block' }}>{doc.document_type}</span>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '16px' }}>
                    <Calendar size={12} /> {new Date(doc.document_date || doc.created_at).toLocaleDateString()}
                  </div>

                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button onClick={() => openViewer(doc)} className="cf-btn cf-btn-primary" style={{ flex: 1, padding: '6px', fontSize: '13px', display: 'flex', justifyContent: 'center', gap: '6px' }}>
                      <Eye size={14} /> View
                    </button>
                    <a href={getBackendUrl(doc.file_url)} download={doc.file_name} className="cf-btn cf-btn-secondary" style={{ padding: '6px 10px', display: 'flex', alignItems: 'center', textDecoration: 'none' }}>
                      <Download size={14} />
                    </a>
                    <button onClick={() => handleDelete(doc.id)} className="cf-btn cf-btn-secondary" style={{ padding: '6px 10px', display: 'flex', alignItems: 'center', color: '#dc2626' }}>
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <UploadDocumentModal
        isOpen={isUploadModalOpen}
        onClose={() => setUploadModalOpen(false)}
        defaultPatientId={patientId}
      />

      <DocumentViewerModal
        isOpen={viewerConfig.isOpen}
        onClose={() => setViewerConfig({ ...viewerConfig, isOpen: false })}
        documentUrl={viewerConfig.url}
        documentName={viewerConfig.name}
        documentType={viewerConfig.type}
      />
    </>
  );
};

export default PatientReportsDrawer;
