import React, { useState } from 'react';
import { useChangePasswordMutation } from '../../../features/auth/authApi';
import CFInput from '../../../components/atoms/CFInput';
import CFButton from '../../../components/atoms/CFButton';
import { KeyRound, ShieldAlert, Check } from 'lucide-react';
import { useDispatch } from 'react-redux';
import { logout } from '../../../features/auth/authSlice';
import { useNavigate } from 'react-router-dom';

export const ChangePasswordPage = () => {
  const [changePassword, { isLoading }] = useChangePasswordMutation();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const [error, setError] = useState(null);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (formData.newPassword !== formData.confirmPassword) {
      return setError("New password and confirm password do not match.");
    }

    if (formData.newPassword.length < 6) {
      return setError("New password must be at least 6 characters long.");
    }

    try {
      await changePassword({ 
        currentPassword: formData.currentPassword, 
        newPassword: formData.newPassword 
      }).unwrap();
      
      alert("Password changed successfully. Please log in again with your new password.");
      
      // Force re-login for security
      dispatch(logout());
      navigate('/login');
    } catch (err) {
      setError(err?.data?.message || "Failed to change password");
    }
  };

  return (
    <div className="page-container" style={{ maxWidth: '600px', margin: '0 auto' }}>
      <div className="page-header" style={{ marginBottom: '24px' }}>
        <h1 className="page-title">Change Password</h1>
        <p className="page-subtitle">Update your account password for enhanced security</p>
      </div>

      <div className="card glass" style={{ padding: '24px' }}>
        
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '16px', marginBottom: '24px', padding: '16px', background: 'rgba(59,130,246,0.05)', borderRadius: '12px', border: '1px solid rgba(59,130,246,0.1)' }}>
          <div style={{ color: '#3b82f6', marginTop: '2px' }}>
            <KeyRound size={20} />
          </div>
          <div>
            <h3 style={{ margin: '0 0 4px 0', fontSize: '14px', fontWeight: 600, color: 'var(--text)' }}>Password Requirements</h3>
            <ul style={{ margin: 0, paddingLeft: '16px', fontSize: '13px', color: 'var(--text-secondary)' }}>
              <li>Must be at least 6 characters long</li>
              <li>Cannot be the same as your current password</li>
              <li>You will be required to log in again after changing your password</li>
            </ul>
          </div>
        </div>

        {error && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 16px', background: 'rgba(239,68,68,0.1)', color: '#ef4444', borderRadius: '8px', fontSize: '13px', fontWeight: 600, marginBottom: '20px' }}>
            <ShieldAlert size={16} /> {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          <CFInput 
            label="Current Password" 
            type="password"
            name="currentPassword" 
            value={formData.currentPassword} 
            onChange={handleChange} 
            required 
          />

          <hr style={{ border: 'none', borderTop: '1px solid var(--border)', margin: '4px 0' }} />

          <CFInput 
            label="New Password" 
            type="password"
            name="newPassword" 
            value={formData.newPassword} 
            onChange={handleChange} 
            required 
          />
          
          <CFInput 
            label="Confirm New Password" 
            type="password"
            name="confirmPassword" 
            value={formData.confirmPassword} 
            onChange={handleChange} 
            required 
          />

          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '8px' }}>
            <CFButton type="submit" disabled={isLoading} icon={Check}>
              {isLoading ? 'Updating...' : 'Update Password'}
            </CFButton>
          </div>
        </form>

      </div>
    </div>
  );
};
