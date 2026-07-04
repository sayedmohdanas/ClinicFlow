import React, { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { setCredentials } from '../authSlice';

export const AdminLoginPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  useEffect(() => {
    // Auto-login as SaaS System Owner/ROOT Admin
    dispatch(setCredentials({
      token: 'dev_token:superadmin:SuperAdmin:root@clinic.com:ROOT:root:clinicflow_main',
      user: { name: 'Super Admin', email: 'root@clinic.com', role: 'ROOT' },
      permissions: ['superadmin.all'],
      clinic: { name: 'System Root', clinic_code: 'root', logo: 'R' }
    }));
    
    // Route to control console immediately
    navigate('/superadmin/dashboard', { replace: true });
  }, [dispatch, navigate]);

  return (
    <div style={{ padding: '64px', textAlign: 'center', color: 'var(--text-secondary)', fontSize: '15px' }}>
      Redirecting to Super Admin panel...
    </div>
  );
};

export default AdminLoginPage;
