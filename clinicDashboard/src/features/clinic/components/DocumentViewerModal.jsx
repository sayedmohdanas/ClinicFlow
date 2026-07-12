import React from 'react';
import { X, ExternalLink } from 'lucide-react';

const DocumentViewerModal = ({ isOpen, onClose, documentUrl, documentName, documentType }) => {
  if (!isOpen) return null;

  const isImage = documentUrl?.toLowerCase().match(/\.(jpeg|jpg|gif|png)$/) != null;
  const isPdf = documentUrl?.toLowerCase().match(/\.(pdf)$/) != null;

  return (
    <div className="modal-overlay" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.8)', zIndex: 1100, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ width: '90%', height: '90%', background: 'var(--surface)', borderRadius: '12px', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        
        {/* Header */}
        <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--bg)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <h2 style={{ fontSize: '18px', fontWeight: 600, margin: 0 }}>{documentName}</h2>
            <span className="badge">{documentType}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <a href={documentUrl} target="_blank" rel="noopener noreferrer" className="cf-btn cf-btn-secondary" style={{ display: 'flex', alignItems: 'center', gap: '6px', textDecoration: 'none' }}>
              <ExternalLink size={14} /> Open in New Tab
            </a>
            <button onClick={onClose} className="btn-icon" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Viewer Area */}
        <div style={{ flex: 1, background: '#111', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'auto' }}>
          {isImage && (
            <img 
              src={documentUrl} 
              alt={documentName} 
              style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }}
            />
          )}
          
          {isPdf && (
            <iframe 
              src={`${documentUrl}#toolbar=0`} 
              title={documentName} 
              width="100%" 
              height="100%" 
              style={{ border: 'none' }}
            />
          )}

          {!isImage && !isPdf && (
            <div style={{ color: 'white', textAlign: 'center' }}>
              <p>Preview not available for this file format.</p>
              <a href={documentUrl} download className="cf-btn cf-btn-primary" style={{ marginTop: '12px', textDecoration: 'none' }}>
                Download File
              </a>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};

export default DocumentViewerModal;
