import React, { useState, useEffect } from 'react';
import { useGetMyProfileQuery, useUpdateMyProfileMutation } from '../../../services/profileApi';
import CFInput from '../../../components/atoms/CFInput';
import CFButton from '../../../components/atoms/CFButton';
import { User, Mail, Phone, HeartPulse, ShieldCheck, KeyRound, Edit2, Check, X } from 'lucide-react';
import { Link } from 'react-router-dom';

export const UserProfilePage = () => {
  const { data: response, isLoading } = useGetMyProfileQuery();
  const profileData = response?.data;
  
  const [updateProfile, { isLoading: isUpdating }] = useUpdateMyProfileMutation();
  
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    emergencyContactName: '',
    emergencyContactPhone: '',
    emergencyContactRelation: '',
  });

  useEffect(() => {
    if (profileData) {
      setFormData({
        name: profileData.name || '',
        email: profileData.email || '',
        phone: profileData.staff_profile?.phone || '',
        emergencyContactName: profileData.staff_profile?.emergency_contact_name || '',
        emergencyContactPhone: profileData.staff_profile?.emergency_contact_phone || '',
        emergencyContactRelation: profileData.staff_profile?.emergency_contact_relation || '',
      });
    }
  }, [profileData]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      await updateProfile(formData).unwrap();
      setIsEditing(false);
      alert("Profile updated successfully");
    } catch (err) {
      alert(err?.data?.message || "Failed to update profile");
    }
  };

  if (isLoading) return <div>Loading profile...</div>;
  if (!profileData) return <div>Profile not found</div>;

  return (
    <div className="page-container" style={{ maxWidth: '800px', margin: '0 auto' }}>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h1 className="page-title">My Profile</h1>
          <p className="page-subtitle">Manage your personal information</p>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <Link to="/app/settings/password" style={{ textDecoration: 'none' }}>
            <CFButton variant="outline" type="button" icon={KeyRound}>Change Password</CFButton>
          </Link>
          {!isEditing ? (
            <CFButton onClick={() => setIsEditing(true)} icon={Edit2}>Edit Profile</CFButton>
          ) : (
            <CFButton variant="outline" onClick={() => setIsEditing(false)} icon={X}>Cancel</CFButton>
          )}
        </div>
      </div>

      <div className="card glass" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '32px' }}>
        
        {/* Profile Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: 'var(--primary-glow)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '32px', fontWeight: 'bold', color: 'var(--primary)' }}>
            {profileData.name ? profileData.name[0].toUpperCase() : 'U'}
          </div>
          <div>
            <h2 style={{ margin: '0 0 8px 0', fontSize: '24px', color: 'var(--text)' }}>{profileData.name}</h2>
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              <span className="badge" style={{ background: 'var(--primary-glow)', color: 'var(--primary)', padding: '4px 10px', borderRadius: '20px', fontSize: '13px', fontWeight: 600 }}>
                {profileData.role_info?.name || profileData.role}
              </span>
              <span className="badge" style={{ background: 'rgba(16, 185, 129, 0.1)', color: '#10b981', padding: '4px 10px', borderRadius: '20px', fontSize: '13px', fontWeight: 600 }}>
                {profileData.staff_profile?.employee_code}
              </span>
            </div>
          </div>
        </div>

        <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* Basic Info Section */}
          <div>
            <h3 style={{ fontSize: '16px', fontWeight: 600, color: 'var(--text)', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <User size={18} /> Basic Information
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <CFInput 
                label="Full Name" 
                name="name" 
                value={formData.name} 
                onChange={handleChange} 
                disabled={!isEditing} 
                required 
              />
              <CFInput 
                label="Email Address" 
                type="email" 
                name="email" 
                value={formData.email} 
                onChange={handleChange} 
                disabled={!isEditing} 
              />
              <CFInput 
                label="Phone Number" 
                name="phone" 
                value={formData.phone} 
                onChange={handleChange} 
                disabled={!isEditing} 
              />
            </div>
          </div>

          <hr style={{ border: 'none', borderTop: '1px solid var(--border)' }} />

          {/* Emergency Contact Section */}
          <div>
            <h3 style={{ fontSize: '16px', fontWeight: 600, color: 'var(--text)', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <HeartPulse size={18} /> Emergency Contact
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <CFInput 
                label="Contact Name" 
                name="emergencyContactName" 
                value={formData.emergencyContactName} 
                onChange={handleChange} 
                disabled={!isEditing} 
              />
              <CFInput 
                label="Contact Phone" 
                name="emergencyContactPhone" 
                value={formData.emergencyContactPhone} 
                onChange={handleChange} 
                disabled={!isEditing} 
              />
              <CFInput 
                label="Relation" 
                name="emergencyContactRelation" 
                value={formData.emergencyContactRelation} 
                onChange={handleChange} 
                disabled={!isEditing} 
              />
            </div>
          </div>

          <hr style={{ border: 'none', borderTop: '1px solid var(--border)' }} />

          {/* Permissions / Role (Read-only) */}
          <div>
            <h3 style={{ fontSize: '16px', fontWeight: 600, color: 'var(--text)', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <ShieldCheck size={18} /> Role & Permissions
            </h3>
            <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginBottom: '12px' }}>
              Your access level is managed by the Clinic Admin.
            </p>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {profileData.role_info?.permissions ? (
                Object.keys(profileData.role_info.permissions).map(module => (
                  <span key={module} style={{ background: 'rgba(99,102,241,0.05)', border: '1px solid rgba(99,102,241,0.2)', color: 'var(--primary)', padding: '4px 10px', borderRadius: '6px', fontSize: '12px' }}>
                    {module.toUpperCase()}
                  </span>
                ))
              ) : (
                <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Standard Access</span>
              )}
            </div>
          </div>

          {isEditing && (
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '16px' }}>
              <CFButton type="submit" disabled={isUpdating} icon={Check}>
                {isUpdating ? 'Saving...' : 'Save Changes'}
              </CFButton>
            </div>
          )}
        </form>

      </div>
    </div>
  );
};
