import React, { useState, useRef, useEffect } from 'react';
import { X, Upload, File, Search, ChevronDown } from 'lucide-react';
import { useUploadDocumentMutation } from '../../../services/documentApi';
import { useGetPatientsQuery } from '../../../services/patientApi';

const documentTypes = [
  "Blood Test", "Urine Test", "X-Ray", "ECG", "CT Scan", 
  "MRI", "Ultrasound", "Prescription", "Referral Letter", "Other"
];

const UploadDocumentModal = ({ isOpen, onClose, defaultPatientId = null }) => {
  const { data: patientsData } = useGetPatientsQuery();
  const [uploadDocument, { isLoading }] = useUploadDocumentMutation();

  const [formData, setFormData] = useState({
    patient_id: defaultPatientId || '',
    document_name: '',
    document_type: 'Other',
    document_date: new Date().toISOString().split('T')[0],
    notes: ''
  });
  const [files, setFiles] = useState([]);
  const [patientSearchQuery, setPatientSearchQuery] = useState('');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [dropdownRef]);

  if (!isOpen) return null;

  const patients = patientsData?.data || [];
  const filteredPatients = patients.filter(p => {
    const search = patientSearchQuery.toLowerCase();
    const nameMatch = p.name ? p.name.toLowerCase().includes(search) : false;
    const codeMatch = p.patient_code ? p.patient_code.toLowerCase().includes(search) : false;
    const phoneMatch = p.phone ? p.phone.includes(search) : false;
    return nameMatch || codeMatch || phoneMatch;
  });

  const selectedPatient = patients.find(p => p.id == formData.patient_id);

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      setFiles(prev => [...prev, ...Array.from(e.target.files)]);
    }
  };

  const removeFile = (indexToRemove) => {
    setFiles(files.filter((_, index) => index !== indexToRemove));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (files.length === 0) return alert("Please select a file to upload.");
    if (!formData.patient_id) return alert("Please select a patient.");
    if (!formData.document_name) return alert("Please enter a document name.");

    try {
      await Promise.all(files.map(async (f, index) => {
        const data = new FormData();
        data.append('file', f);
        Object.keys(formData).forEach(key => {
          // If multiple files, append an index to the document name
          if (key === 'document_name' && files.length > 1) {
            data.append(key, `${formData.document_name} (${index + 1})`);
          } else {
            data.append(key, formData[key]);
          }
        });
        return uploadDocument(data).unwrap();
      }));

      onClose();
      // Reset form
      setFiles([]);
      setFormData({
        patient_id: defaultPatientId || '',
        document_name: '',
        document_type: 'Other',
        document_date: new Date().toISOString().split('T')[0],
        notes: ''
      });
    } catch (err) {
      console.error(err);
      alert("Failed to upload document: " + (err.data?.message || err.message));
    }
  };

  return (
    <div className="modal-overlay" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ width: '100%', maxWidth: '500px', padding: '24px', background: 'var(--surface)', borderRadius: '16px', border: '1px solid var(--border)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h2 style={{ fontSize: '20px', fontWeight: 600 }}>Upload Document</h2>
          <button onClick={onClose} className="btn-icon"><X size={20} /></button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          
          {!defaultPatientId && (
            <div ref={dropdownRef} style={{ position: 'relative' }}>
              <label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', fontWeight: 500 }}>Select Patient *</label>
              
              <div 
                className="workspace-input" 
                style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer', background: 'var(--bg)' }}
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              >
                <span>{selectedPatient ? `${selectedPatient.name} (${selectedPatient.patient_code || selectedPatient.phone})` : '-- Select Patient --'}</span>
                <ChevronDown size={16} style={{ color: 'var(--text-secondary)' }} />
              </div>

              {isDropdownOpen && (
                <div style={{ position: 'absolute', top: '100%', left: 0, right: 0, background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '8px', marginTop: '4px', zIndex: 10, boxShadow: '0 4px 12px rgba(0,0,0,0.1)', maxHeight: '250px', display: 'flex', flexDirection: 'column' }}>
                  <div style={{ padding: '8px', borderBottom: '1px solid var(--border)', position: 'sticky', top: 0, background: 'var(--surface)', zIndex: 2 }}>
                    <div style={{ position: 'relative' }}>
                      <Search size={14} style={{ position: 'absolute', left: '10px', top: '10px', color: 'var(--text-secondary)' }} />
                      <input 
                        type="text" 
                        placeholder="Search by Name or ID..." 
                        style={{ width: '100%', padding: '8px 10px 8px 30px', border: '1px solid var(--border)', borderRadius: '6px', outline: 'none', fontSize: '13px', background: 'var(--bg)', color: 'var(--text)' }}
                        value={patientSearchQuery}
                        onChange={e => setPatientSearchQuery(e.target.value)}
                        onClick={e => e.stopPropagation()}
                        autoFocus
                      />
                    </div>
                  </div>
                  <div style={{ overflowY: 'auto', flex: 1 }}>
                    {filteredPatients.length === 0 ? (
                      <div style={{ padding: '12px', textAlign: 'center', fontSize: '13px', color: 'var(--text-secondary)' }}>No patients found</div>
                    ) : (
                      filteredPatients.map(p => (
                        <div 
                          key={p.id} 
                          style={{ padding: '10px 12px', cursor: 'pointer', fontSize: '13px', borderBottom: '1px solid var(--border)', background: formData.patient_id === p.id ? 'var(--primary-glow)' : 'transparent' }}
                          onClick={() => {
                            setFormData({ ...formData, patient_id: p.id });
                            setIsDropdownOpen(false);
                            setPatientSearchQuery('');
                          }}
                          className="hover:bg-gray-50/50"
                        >
                          <div style={{ fontWeight: 600 }}>{p.name}</div>
                          <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>ID: {p.patient_code || 'N/A'} • {p.phone}</div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', fontWeight: 500 }}>Document Name *</label>
              <input 
                type="text" 
                className="workspace-input" 
                style={{ width: '100%' }}
                placeholder="e.g. Complete Blood Count"
                value={formData.document_name}
                onChange={e => setFormData({ ...formData, document_name: e.target.value })}
                required
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', fontWeight: 500 }}>Document Type *</label>
              <select 
                className="workspace-input" 
                style={{ width: '100%' }}
                value={formData.document_type}
                onChange={e => setFormData({ ...formData, document_type: e.target.value })}
              >
                {documentTypes.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', fontWeight: 500 }}>Document Date</label>
            <input 
              type="date" 
              className="workspace-input" 
              style={{ width: '100%' }}
              value={formData.document_date}
              onChange={e => setFormData({ ...formData, document_date: e.target.value })}
            />
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', fontWeight: 500 }}>Upload File (PDF/Image max 10MB) *</label>
            <div style={{ border: '2px dashed var(--border)', padding: '20px', borderRadius: '8px', textAlign: 'center', background: 'var(--surface)' }}>
              <input 
                type="file" 
                id="file-upload" 
                style={{ display: 'none' }} 
                accept=".pdf,.jpg,.jpeg,.png"
                multiple
                onChange={handleFileChange}
              />
              <label htmlFor="file-upload" style={{ cursor: 'pointer', display: 'inline-flex', flexDirection: 'column', alignItems: 'center', gap: '10px' }}>
                <Upload size={32} style={{ color: 'var(--primary)' }} />
                <span style={{ fontSize: '14px', fontWeight: 500, color: 'var(--primary)' }}>Click to browse</span>
              </label>
              {files.length > 0 && (
                <div style={{ marginTop: '16px', textAlign: 'left', width: '100%' }}>
                  <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '8px' }}>
                    Selected Files ({files.length})
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '120px', overflowY: 'auto', paddingRight: '4px' }}>
                    {files.map((f, i) => (
                      <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 12px', background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: '6px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', overflow: 'hidden' }}>
                          <File size={14} style={{ color: 'var(--primary)', flexShrink: 0 }} />
                          <span style={{ fontSize: '13px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{f.name}</span>
                        </div>
                        <button type="button" onClick={(e) => { e.preventDefault(); e.stopPropagation(); removeFile(i); }} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)', padding: '4px', display: 'flex' }}>
                          <X size={14} className="hover:text-red-500" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', fontWeight: 500 }}>Notes (Optional)</label>
            <textarea 
              className="workspace-input" 
              style={{ width: '100%', minHeight: '60px' }}
              value={formData.notes}
              onChange={e => setFormData({ ...formData, notes: e.target.value })}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
            <button type="button" onClick={onClose} style={{ padding: '10px 20px', background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: '8px', cursor: 'pointer', color: 'var(--text)', fontWeight: 600 }}>Cancel</button>
            <button type="submit" style={{ padding: '10px 20px', background: 'var(--primary)', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 600, cursor: 'pointer' }} disabled={isLoading}>
              {isLoading ? 'Uploading...' : 'Upload Report'}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};

export default UploadDocumentModal;
