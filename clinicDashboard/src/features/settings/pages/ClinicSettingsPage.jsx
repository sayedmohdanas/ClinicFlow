import React, { useState, useEffect } from 'react';
import { useGetClinicSettingsQuery, useUpdateClinicSettingsMutation } from '../../../services/settingsApi';
import CFInput from '../../../components/atoms/CFInput';
import CFButton from '../../../components/atoms/CFButton';
import { Hospital, MapPin, Receipt, Clock, Check, Edit2, X, FlaskConical } from 'lucide-react';

export const ClinicSettingsPage = () => {
  const { data: response, isLoading } = useGetClinicSettingsQuery();
  const clinic = response?.data;
  
  const [updateSettings, { isLoading: isUpdating }] = useUpdateClinicSettingsMutation();
  
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    address: '',
    city: '',
    state: '',
    pincode: '',
    consultation_fee: '',
    invoice_prefix: '',
    currency: '',
    tax_percentage: '',
    appointment_duration: '',
  });

  useEffect(() => {
    if (clinic) {
      setFormData({
        name: clinic.name || '',
        phone: clinic.phone || '',
        email: clinic.email || '',
        address: clinic.address || '',
        city: clinic.city || '',
        state: clinic.state || '',
        pincode: clinic.pincode || '',
        consultation_fee: clinic.consultation_fee || '',
        invoice_prefix: clinic.invoice_prefix || 'INV-',
        currency: clinic.currency || 'INR',
        tax_percentage: clinic.tax_percentage || '0',
        appointment_duration: clinic.appointment_duration || '15',
      });
    }
  }, [clinic]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      await updateSettings(formData).unwrap();
      setIsEditing(false);
      alert("Clinic settings updated successfully.");
    } catch (err) {
      alert(err?.data?.message || "Failed to update clinic settings.");
    }
  };

  if (isLoading) return <div>Loading settings...</div>;
  if (!clinic) return <div>Settings not found</div>;

  return (
    <div className="page-container" style={{ maxWidth: '900px', margin: '0 auto' }}>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h1 className="page-title">Clinic Settings</h1>
          <p className="page-subtitle">Manage clinic-wide configuration and preferences</p>
        </div>
        <div>
          {!isEditing ? (
            <CFButton onClick={() => setIsEditing(true)} icon={Edit2}>Edit Settings</CFButton>
          ) : (
            <CFButton variant="outline" onClick={() => setIsEditing(false)} icon={X}>Cancel</CFButton>
          )}
        </div>
      </div>

      <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        
        {/* Basic Information */}
        <div className="card glass" style={{ padding: '24px' }}>
          <h3 style={{ fontSize: '16px', fontWeight: 600, color: 'var(--text)', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Hospital size={18} /> Basic Information
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            <CFInput label="Clinic Name" name="name" value={formData.name} onChange={handleChange} disabled={!isEditing} required />
            <CFInput label="Email Address" type="email" name="email" value={formData.email} onChange={handleChange} disabled={!isEditing} />
            <CFInput label="Contact Phone" name="phone" value={formData.phone} onChange={handleChange} disabled={!isEditing} />
          </div>
        </div>

        {/* Location & Address */}
        <div className="card glass" style={{ padding: '24px' }}>
          <h3 style={{ fontSize: '16px', fontWeight: 600, color: 'var(--text)', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <MapPin size={18} /> Location & Address
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            <div style={{ gridColumn: '1 / -1' }}>
              <CFInput label="Full Address" name="address" value={formData.address} onChange={handleChange} disabled={!isEditing} />
            </div>
            <CFInput label="City" name="city" value={formData.city} onChange={handleChange} disabled={!isEditing} />
            <CFInput label="State" name="state" value={formData.state} onChange={handleChange} disabled={!isEditing} />
            <CFInput label="Pincode" name="pincode" value={formData.pincode} onChange={handleChange} disabled={!isEditing} />
          </div>
        </div>

        {/* Billing & Invoicing Settings */}
        <div className="card glass" style={{ padding: '24px' }}>
          <h3 style={{ fontSize: '16px', fontWeight: 600, color: 'var(--text)', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Receipt size={18} /> Billing Settings
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            <CFInput label="Default Consultation Fee" type="number" step="0.01" name="consultation_fee" value={formData.consultation_fee} onChange={handleChange} disabled={!isEditing} required />
            <CFInput label="Invoice Prefix" name="invoice_prefix" value={formData.invoice_prefix} onChange={handleChange} disabled={!isEditing} required />
            <CFInput label="Currency" name="currency" value={formData.currency} onChange={handleChange} disabled={!isEditing} required />
            <CFInput label="Tax Percentage (%)" type="number" step="0.01" name="tax_percentage" value={formData.tax_percentage} onChange={handleChange} disabled={!isEditing} required />
          </div>
        </div>

        {/* Appointment Settings */}
        <div className="card glass" style={{ padding: '24px' }}>
          <h3 style={{ fontSize: '16px', fontWeight: 600, color: 'var(--text)', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Clock size={18} /> Appointment Settings
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            <CFInput label="Appointment Duration (Minutes)" type="number" name="appointment_duration" value={formData.appointment_duration} onChange={handleChange} disabled={!isEditing} required />
            {/* Future: Working Days and Hours inputs can go here */}
            <div style={{ display: 'flex', alignItems: 'flex-end' }}>
              <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Working days and hours configuration coming soon.</p>
            </div>
          </div>
        </div>

        {/* Save Button */}
        {isEditing && (
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '8px', position: 'sticky', bottom: '24px', zIndex: 10 }}>
            <CFButton type="submit" disabled={isUpdating} icon={Check} style={{ boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' }}>
              {isUpdating ? 'Saving...' : 'Save All Settings'}
            </CFButton>
          </div>
        )}

      </form>
    </div>
  );
};
