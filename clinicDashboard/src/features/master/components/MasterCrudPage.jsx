import React, { useState } from 'react';
import { Search, Plus, Edit2, ArrowUp, ArrowDown } from 'lucide-react';
import {
  useGetMasterDataQuery,
  useCreateMasterDataMutation,
  useUpdateMasterDataMutation,
  useUpdateMasterDataStatusMutation,
  useReorderMasterDataMutation
} from '../../../services/masterApi';

const MasterCrudPage = ({ entity, title, columns }) => {
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [formData, setFormData] = useState({});

  const { data: resultData, isLoading: loading, refetch } = useGetMasterDataQuery({ entity, search });
  const [createMasterData] = useCreateMasterDataMutation();
  const [updateMasterData] = useUpdateMasterDataMutation();
  const [updateMasterDataStatus] = useUpdateMasterDataStatusMutation();
  const [reorderMasterData] = useReorderMasterDataMutation();

  const data = resultData?.data || [];

  const handleToggleActive = async (id, currentStatus) => {
    try {
      await updateMasterDataStatus({ entity, id, active: !currentStatus }).unwrap();
      alert('Status updated');
      refetch();
    } catch (err) {
      alert('Failed to update status');
    }
  };

  const handleMove = async (index, direction) => {
    if (direction === -1 && index === 0) return;
    if (direction === 1 && index === data.length - 1) return;

    const newData = [...data];
    const temp = newData[index];
    newData[index] = newData[index + direction];
    newData[index + direction] = temp;

    // Update display orders
    const itemsToUpdate = newData.map((item, i) => ({
      id: item.id,
      display_order: i + 1
    }));

    try {
      await reorderMasterData({ entity, items: itemsToUpdate }).unwrap();
      alert('Reordered successfully');
      refetch();
    } catch (err) {
      alert('Failed to reorder');
      refetch(); // Revert
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (editingRecord) {
        await updateMasterData({ entity, id: editingRecord.id, data: formData }).unwrap();
        alert('Record updated');
      } else {
        await createMasterData({ entity, data: formData }).unwrap();
        alert('Record created');
      }
      setModalOpen(false);
      refetch();
    } catch (err) {
      alert(err.data?.message || 'Operation failed');
    }
  };

  const openModal = (record = null) => {
    setEditingRecord(record);
    if (record) {
      setFormData(record);
    } else {
      const initialData = {};
      columns.forEach(col => {
        initialData[col.key] = col.defaultValue !== undefined ? col.defaultValue : '';
      });
      setFormData(initialData);
    }
    setModalOpen(true);
  };

  return (
    <div style={{ padding: '24px', maxWidth: '1200px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h1 style={{ fontSize: '24px', fontWeight: 'bold' }}>{title}</h1>
        <button
          onClick={() => openModal()}
          className="cf-btn cf-btn-primary"
          style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
        >
          <Plus size={18} />
          Add New
        </button>
      </div>

      <div className="glass-card" style={{ padding: '20px' }}>
        <div style={{ marginBottom: '20px', position: 'relative', maxWidth: '300px' }}>
          <Search size={18} style={{ position: 'absolute', left: '12px', top: '10px', color: 'var(--text-secondary)' }} />
          <input
            type="text"
            placeholder="Search records..."
            className="workspace-input"
            style={{ paddingLeft: '38px', width: '100%' }}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ background: 'rgba(0,0,0,0.02)', borderBottom: '1px solid var(--border)' }}>
                <th style={{ padding: '15px 20px', fontWeight: 600, color: 'var(--text-secondary)', fontSize: '13px' }}>Order</th>
                {columns.map(col => (
                  <th key={col.key} style={{ padding: '15px 20px', fontWeight: 600, color: 'var(--text-secondary)', fontSize: '13px' }}>{col.label}</th>
                ))}
                <th style={{ padding: '15px 20px', fontWeight: 600, color: 'var(--text-secondary)', fontSize: '13px' }}>Status</th>
                <th style={{ padding: '15px 20px', fontWeight: 600, color: 'var(--text-secondary)', fontSize: '13px', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={columns.length + 3} style={{ textAlign: 'center', padding: '30px', color: 'var(--text-secondary)' }}>Loading...</td>
                </tr>
              ) : data.length === 0 ? (
                <tr>
                  <td colSpan={columns.length + 3} style={{ textAlign: 'center', padding: '30px', color: 'var(--text-secondary)' }}>No records found</td>
                </tr>
              ) : (
                data.map((item, index) => (
                  <tr key={item.id} style={{ borderBottom: '1px solid var(--border)' }} className="hover:bg-gray-50/50">
                    <td style={{ padding: '15px 20px', fontSize: '14px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <button disabled={index === 0} onClick={() => handleMove(index, -1)} style={{ background: 'none', border: 'none', cursor: index === 0 ? 'not-allowed' : 'pointer', opacity: index === 0 ? 0.3 : 1 }}><ArrowUp size={16} color="var(--text-secondary)" /></button>
                        <button disabled={index === data.length - 1} onClick={() => handleMove(index, 1)} style={{ background: 'none', border: 'none', cursor: index === data.length - 1 ? 'not-allowed' : 'pointer', opacity: index === data.length - 1 ? 0.3 : 1 }}><ArrowDown size={16} color="var(--text-secondary)" /></button>
                      </div>
                    </td>
                    {columns.map(col => (
                      <td key={col.key} style={{ padding: '15px 20px', fontSize: '14px' }}>
                        {item[col.key]}
                      </td>
                    ))}
                    <td style={{ padding: '15px 20px' }}>
                      <button
                        onClick={() => handleToggleActive(item.id, item.active)}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
                      >
                        <span className={`status-badge status-${item.active ? 'active' : 'inactive'}`}>{item.active ? 'Active' : 'Inactive'}</span>
                      </button>
                    </td>
                    <td style={{ padding: '15px 20px', textAlign: 'right' }}>
                      <button onClick={() => openModal(item)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--primary)' }}>
                        <Edit2 size={18} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {modalOpen && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50, padding: '16px' }}>
          <div className="glass-card" style={{ width: '100%', maxWidth: '500px', maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ padding: '20px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ fontSize: '20px', fontWeight: 'bold', margin: 0 }}>{editingRecord ? 'Edit' : 'Add'} {title}</h2>
              <button onClick={() => setModalOpen(false)} style={{ background: 'none', border: 'none', fontSize: '24px', cursor: 'pointer', color: 'var(--text-secondary)' }}>&times;</button>
            </div>
            <form onSubmit={handleSave} style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {columns.map(col => (
                <div key={col.key}>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', fontSize: '14px' }}>{col.label}</label>
                  {col.type === 'textarea' ? (
                    <textarea
                      required={col.required}
                      className="workspace-input"
                      style={{ minHeight: '100px', width: '100%' }}
                      placeholder={col.placeholder || ''}
                      value={formData[col.key] || ''}
                      onChange={(e) => setFormData({ ...formData, [col.key]: e.target.value })}
                    />
                  ) : col.type === 'number' ? (
                    <input
                      type="number"
                      step="any"
                      required={col.required}
                      className="workspace-input"
                      style={{ width: '100%' }}
                      placeholder={col.placeholder || ''}
                      value={formData[col.key] || ''}
                      onChange={(e) => setFormData({ ...formData, [col.key]: e.target.value })}
                    />
                  ) : (
                    <input
                      type="text"
                      required={col.required}
                      className="workspace-input"
                      style={{ width: '100%' }}
                      placeholder={col.placeholder || ''}
                      value={formData[col.key] || ''}
                      onChange={(e) => setFormData({ ...formData, [col.key]: e.target.value })}
                    />
                  )}
                </div>
              ))}
              <div style={{ paddingTop: '16px', display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                <button type="button" onClick={() => setModalOpen(false)} className="cf-btn cf-btn-secondary">Cancel</button>
                <button type="submit" className="cf-btn cf-btn-primary">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default MasterCrudPage;
