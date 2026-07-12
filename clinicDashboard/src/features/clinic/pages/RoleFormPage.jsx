import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ShieldCheck, Save, ChevronLeft, Loader2, Info } from 'lucide-react';
import { useGetRolesQuery, useCreateRoleMutation, useUpdateRoleMutation, useGetModulesQuery } from '../../../services/roleApi';

export const RoleFormPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = !!id;

  const [form, setForm] = useState({ name: '', description: '', permissions: {} });
  
  const { data: rolesData, isLoading: isRolesLoading } = useGetRolesQuery(undefined, { skip: !isEdit });
  const { data: modulesData, isLoading: isModulesLoading } = useGetModulesQuery();
  
  const [createRole, { isLoading: isCreating }] = useCreateRoleMutation();
  const [updateRole, { isLoading: isUpdating }] = useUpdateRoleMutation();

  const MODULE_PERMISSIONS = modulesData?.data || {};

  useEffect(() => {
    if (isEdit && rolesData?.data) {
      const role = rolesData.data.find(r => r.id === parseInt(id, 10));
      if (role) {
        setForm({
          name: role.name,
          description: role.description || '',
          permissions: role.permissions || {}
        });
      }
    }
  }, [isEdit, rolesData, id]);

  const setField = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const handlePermissionChange = (module, action, checked) => {
    setForm(p => {
      const modPerms = p.permissions[module] ? [...p.permissions[module]] : [];
      if (checked && !modPerms.includes(action)) {
        modPerms.push(action);
      } else if (!checked && modPerms.includes(action)) {
        modPerms.splice(modPerms.indexOf(action), 1);
      }
      return { ...p, permissions: { ...p.permissions, [module]: modPerms } };
    });
  };

  const handleSelectAllModule = (module, actions, checked) => {
    setForm(p => {
      if (checked) {
        return { ...p, permissions: { ...p.permissions, [module]: [...actions] } };
      } else {
        return { ...p, permissions: { ...p.permissions, [module]: [] } };
      }
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return alert("Role name is required.");
    
    try {
      if (isEdit) {
        await updateRole({ id, ...form }).unwrap();
      } else {
        await createRole(form).unwrap();
      }
      navigate('/app/roles');
    } catch (err) {
      alert(err.data?.message || 'Operation failed.');
    }
  };

  const isSaving = isCreating || isUpdating;
  const isLoading = isRolesLoading || isModulesLoading;

  if (isLoading) {
    return <div style={{ padding: '40px', textAlign: 'center' }}>Loading...</div>;
  }

  // Pre-calculate to see if role is editable
  const isSystemRole = isEdit && rolesData?.data?.find(r => r.id === parseInt(id))?.is_system;
  const isClinicAdmin = isEdit && rolesData?.data?.find(r => r.id === parseInt(id))?.name === 'Clinic Admin';

  return (
    <div style={{ padding: '24px', maxWidth: '1000px', margin: '0 auto' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '24px' }}>
        <button 
          onClick={() => navigate(-1)}
          style={{ width: '40px', height: '40px', borderRadius: '50%', border: '1px solid var(--border)', background: 'var(--bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'var(--text-secondary)' }}
        >
          <ChevronLeft size={20} />
        </button>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 700, margin: 0, display: 'flex', alignItems: 'center', gap: '10px' }}>
            <ShieldCheck size={28} style={{ color: 'var(--primary)' }} />
            {isEdit ? 'Edit Role' : 'Create Role'}
          </h1>
          <p style={{ margin: '4px 0 0', color: 'var(--text-secondary)', fontSize: '14px' }}>
            Define custom access levels and module permissions
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="glass-card" style={{ padding: '24px', marginBottom: '24px' }}>
          <h2 style={{ margin: '0 0 20px', fontSize: '16px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}>
            Role Details
          </h2>
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '20px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Role Name *</label>
              <input 
                value={form.name} 
                onChange={(e) => setField('name', e.target.value)}
                disabled={isSystemRole}
                required
                style={{ padding: '10px 12px', borderRadius: '8px', border: '1.5px solid var(--border)', background: isSystemRole ? 'var(--bg)' : '#fff', color: 'var(--text)', outline: 'none' }}
                placeholder="e.g. Senior Nurse"
              />
              {isSystemRole && (
                <div style={{ fontSize: '12px', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '4px' }}>
                  <Info size={12} /> System role names cannot be changed
                </div>
              )}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Description</label>
              <input 
                value={form.description} 
                onChange={(e) => setField('description', e.target.value)}
                disabled={isClinicAdmin}
                style={{ padding: '10px 12px', borderRadius: '8px', border: '1.5px solid var(--border)', background: isClinicAdmin ? 'var(--bg)' : '#fff', color: 'var(--text)', outline: 'none' }}
                placeholder="Briefly describe what this role does"
              />
            </div>
          </div>
        </div>

        <div className="glass-card" style={{ padding: '24px', marginBottom: '24px' }}>
          <h2 style={{ margin: '0 0 20px', fontSize: '16px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}>
            Permissions
          </h2>
          {isClinicAdmin && (
            <div style={{ padding: '12px', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '8px', color: '#dc2626', fontSize: '13px', marginBottom: '20px', display: 'flex', gap: '8px' }}>
              <Info size={18} style={{ flexShrink: 0 }} />
              Clinic Admin has full system access. These permissions are immutable.
            </div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {Object.entries(MODULE_PERMISSIONS).map(([moduleName, actions]) => {
              const currentPerms = form.permissions[moduleName] || [];
              const isAllChecked = actions.every(a => currentPerms.includes(a));
              
              return (
                <div key={moduleName} style={{ border: '1px solid var(--border)', borderRadius: '12px', overflow: 'hidden' }}>
                  <div style={{ padding: '12px 16px', background: 'var(--bg)', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontWeight: 600, textTransform: 'capitalize' }}>{moduleName} Module</span>
                    
                    <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', cursor: isClinicAdmin ? 'not-allowed' : 'pointer', userSelect: 'none' }}>
                      <input 
                        type="checkbox" 
                        checked={isAllChecked}
                        disabled={isClinicAdmin}
                        onChange={(e) => handleSelectAllModule(moduleName, actions, e.target.checked)}
                        style={{ cursor: isClinicAdmin ? 'not-allowed' : 'pointer' }}
                      />
                      Select All
                    </label>
                  </div>
                  <div style={{ padding: '16px', display: 'flex', flexWrap: 'wrap', gap: '20px' }}>
                    {actions.map(action => (
                      <label key={action} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', cursor: isClinicAdmin ? 'not-allowed' : 'pointer', userSelect: 'none' }}>
                        <input 
                          type="checkbox" 
                          checked={currentPerms.includes(action)}
                          disabled={isClinicAdmin}
                          onChange={(e) => handlePermissionChange(moduleName, action, e.target.checked)}
                          style={{ cursor: isClinicAdmin ? 'not-allowed' : 'pointer' }}
                        />
                        <span style={{ textTransform: 'capitalize' }}>{action}</span>
                      </label>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
          <button 
            type="button" 
            onClick={() => navigate(-1)}
            style={{ padding: '10px 20px', background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: '8px', fontWeight: 600, cursor: 'pointer' }}
          >
            Cancel
          </button>
          <button 
            type="submit" 
            disabled={isSaving || isClinicAdmin}
            style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 24px', background: 'var(--primary)', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 600, cursor: (isSaving || isClinicAdmin) ? 'not-allowed' : 'pointer', opacity: (isSaving || isClinicAdmin) ? 0.7 : 1 }}
          >
            {isSaving ? <Loader2 size={18} className="spin" /> : <Save size={18} />}
            {isSaving ? 'Saving...' : 'Save Role'}
          </button>
        </div>
      </form>
    </div>
  );
};
