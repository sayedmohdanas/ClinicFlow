import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Building2,
  Search,
  Terminal,
  Save,
  ChevronRight,
  ChevronLeft,
  Image as ImageIcon,
  Upload,
  Crop,
  CheckCircle,
  FileText,
  PlusCircle,
  Edit,
  Power,
  PowerOff
} from 'lucide-react';
import {
  useGetClinicsQuery,
  useRegisterClinicMutation,
  useUpdateClinicMutation,
  useToggleClinicStatusMutation
} from '../superAdminApi';
import CFInput from '../../../components/atoms/CFInput';
import CFButton from '../../../components/atoms/CFButton';

const AVAILABLE_MODULES = [
  { id: 'patients', label: 'Patients' },
  { id: 'medical', label: 'Medical' },
  { id: 'appointments', label: 'Appointments' },
  { id: 'billing', label: 'Billing' },
  { id: 'pharmacy', label: 'Pharmacy (Inventory)' },
  { id: 'laboratory', label: 'Laboratory' },
  { id: 'staff', label: 'Staff' },
  { id: 'roles', label: 'Role Management' },
  { id: 'reports', label: 'Reports' },
  { id: 'settings', label: 'Settings' }
];

// Validation Schema covering all wizard inputs
const registerClinicSchema = z.object({
  name: z.string().min(3, 'Clinic Name must be at least 3 characters'),
  clinicCode: z.string().optional().or(z.literal('')),
  dbName: z.string().optional().or(z.literal('')),
  phone: z.string().optional().or(z.literal('')),
  email: z.string().email('Please enter a valid email address').optional().or(z.literal('')),
  website: z.string().optional().or(z.literal('')),
  clinicType: z.string().default('General'),
  licenseNumber: z.string().optional().or(z.literal('')),
  shortName: z.string().optional().or(z.literal('')),
  description: z.string().optional().or(z.literal('')),

  // Contact section
  address: z.string().optional().or(z.literal('')),
  state: z.string().optional().or(z.literal('')),
  city: z.string().optional().or(z.literal('')),
  subArea: z.string().optional().or(z.literal('')),

  // Primary administrator credentials (required only for new registration)
  adminName: z.string().optional().or(z.literal('')),
  adminEmail: z.string().optional().or(z.literal('')),
  adminPassword: z.string().optional().or(z.literal('')),
});

const INDIAN_STATES_CITIES = {
  "Andhra Pradesh": ["Visakhapatnam", "Vijayawada", "Guntur", "Nellore", "Tirupati"],
  "Arunachal Pradesh": ["Itanagar", "Tawang", "Naharlagun", "Pasighat"],
  "Assam": ["Guwahati", "Dibrugarh", "Silchar", "Tezpur", "Jorhat"],
  "Bihar": ["Patna", "Gaya", "Bhagalpur", "Muzaffarpur", "Purnia"],
  "Chhattisgarh": ["Raipur", "Bhilai", "Bilaspur", "Korba", "Durg", "Dhamtari"],
  "Goa": ["Panaji", "Margao", "Vasco da Gama", "Mapusa"],
  "Gujarat": ["Ahmedabad", "Surat", "Vadodara", "Rajkot", "Bhavnagar", "Jamnagar"],
  "Haryana": ["Faridabad", "Gurugram", "Panipat", "Ambala", "Yamunanagar"],
  "Himachal Pradesh": ["Shimla", "Dharamshala", "Solan", "Mandi"],
  "Jharkhand": ["Ranchi", "Jamshedpur", "Dhanbad", "Bokaro", "Deoghar"],
  "Karnataka": ["Bengaluru", "Mysuru", "Hubballi", "Mangaluru", "Belagavi"],
  "Kerala": ["Thiruvananthapuram", "Kochi", "Kozhikode", "Thrissur", "Kollam"],
  "Madhya Pradesh": ["Indore", "Bhopal", "Jabalpur", "Gwalior", "Ujjain"],
  "Maharashtra": ["Mumbai", "Pune", "Nagpur", "Thane", "Nashik", "Aurangabad", "Solapur"],
  "Manipur": ["Imphal", "Thoubal", "Kakching"],
  "Meghalaya": ["Shillong", "Tura", "Jowai"],
  "Mizoram": ["Aizawl", "Lunglei", "Champhai"],
  "Nagaland": ["Kohima", "Dimapur", "Mokokchung"],
  "Odisha": ["Bhubaneswar", "Cuttack", "Rourkela", "Sambalpur", "Puri"],
  "Punjab": ["Ludhiana", "Amritsar", "Jalandhar", "Patiala", "Bathinda"],
  "Rajasthan": ["Jaipur", "Jodhpur", "Kota", "Udaipur", "Ajmer", "Bikaner"],
  "Sikkim": ["Gangtok", "Namchi", "Geyzing"],
  "Tamil Nadu": ["Chennai", "Coimbatore", "Madurai", "Trichy", "Salem", "Tirunelveli"],
  "Telangana": ["Hyderabad", "Warangal", "Nizamabad", "Karimnagar", "Khammam"],
  "Tripura": ["Agartala", "Dharmanagar", "Udaipur"],
  "Uttar Pradesh": ["Lucknow", "Kanpur", "Ghaziabad", "Agra", "Meerut", "Varanasi", "Noida", "Prayagraj"],
  "Uttarakhand": ["Dehradun", "Haridwar", "Rishikesh", "Haldwani", "Roorkee"],
  "West Bengal": ["Kolkata", "Howrah", "Durgapur", "Asansol", "Siliguri", "Darjeeling"],
  "Delhi": ["New Delhi", "Dwarka", "Rohini", "Vasant Kunj"],
  "Jammu & Kashmir": ["Srinagar", "Jammu", "Anantnag", "Baramulla"]
};

export const SuperAdminDashboard = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || 'list';
  const setActiveTab = (tabVal) => {
    setSearchParams({ tab: tabVal });
  };
  const [searchTerm, setSearchTerm] = useState('');
  const [terminalLogs, setTerminalLogs] = useState([]);
  const [isProvisioning, setIsProvisioning] = useState(false);
  const [selectedState, setSelectedState] = useState('Uttar Pradesh');

  // Wizard state
  const [wizardStep, setWizardStep] = useState(1); // 1: Personal (Clinic Info), 2: Admin settings, 3: Contact Details, 4: Preview

  // Image Upload / Cropper states
  const [logoFile, setLogoFile] = useState(null);
  const [loginLogoFile, setLoginLogoFile] = useState(null);
  const [coverFile, setCoverFile] = useState(null);

  const [cropperOpen, setCropperOpen] = useState(false);
  const [targetUpload, setTargetUpload] = useState(''); // 'logo' | 'loginLogo' | 'cover'
  const [tempImageSrc, setTempImageSrc] = useState('');
  const [selectedModules, setSelectedModules] = useState(AVAILABLE_MODULES.map(m => m.id));

  // API hooks
  const { data: response, isLoading: isClinicsLoading, refetch } = useGetClinicsQuery();
  const [registerClinic] = useRegisterClinicMutation();
  const [updateClinic] = useUpdateClinicMutation();
  const [toggleClinicStatus, { isLoading: isToggling }] = useToggleClinicStatusMutation();

  // Edit Clinic tracking state
  const [editingClinic, setEditingClinic] = useState(null);

  const handleOpenEditModal = (clinic) => {
    setEditingClinic(clinic);

    // Set all form fields with existing clinic registry details
    reset({
      name: clinic.name || '',
      clinicCode: clinic.clinic_code || '',
      dbName: clinic.connection?.database_name || '',
      clinicType: clinic.clinic_type || 'General',
      phone: clinic.phone || '',
      email: clinic.email || '',
      website: clinic.website || '',
      licenseNumber: clinic.license_number || '',
      shortName: clinic.short_name || '',
      description: clinic.description || '',
      state: clinic.state || 'Uttar Pradesh',
      city: clinic.city || '',
      subArea: clinic.sub_area || '',
    });

    setLogoFile(clinic.logo || null);
    setLoginLogoFile(clinic.login_logo || null);
    setCoverFile(clinic.cover_image || null);
    setSelectedState(clinic.state || 'Uttar Pradesh');

    if (clinic.allowed_modules) {
      setSelectedModules(clinic.allowed_modules.filter(m => m.enabled).map(m => m.id));
    } else {
      setSelectedModules(AVAILABLE_MODULES.map(m => m.id));
    }

    // Switch view to the dynamic multi-step form wizard
    setActiveTab('register');
    setWizardStep(1);
  };

  const handleWizardNext = () => {
    setWizardStep(prev => prev + 1);
  };

  const handleWizardPrev = () => {
    setWizardStep(prev => prev - 1);
  };

  const handleToggleClinic = async (id) => {
    try {
      await toggleClinicStatus(id).unwrap();
    } catch (err) {
      alert(err.data?.message || 'Failed to change clinic status');
    }
  };

  const clinics = response?.data || [];

  const { register, handleSubmit, reset, watch, setValue, formState: { errors } } = useForm({
    resolver: zodResolver(registerClinicSchema),
    defaultValues: {
      clinicType: 'General',
      phone: '',
      email: '',
      website: '',
      licenseNumber: '',
      shortName: '',
      description: '',
      address: '',
      state: 'Uttar Pradesh',
      city: '',
      subArea: '',
    }
  });

  // Keep database name in sync with clinic code dynamically if not touched
  const watchedCode = watch('clinicCode');
  React.useEffect(() => {
    if (watchedCode) {
      const sanitized = watchedCode.toLowerCase().replace(/[^a-z0-9-]/g, '');
      setValue('dbName', `clinic_${sanitized.replace(/-/g, '_')}`);
    }
  }, [watchedCode, setValue]);

  // Keep admin email in sync as <adminName>@yopmail.com
  const watchedAdminName = watch('adminName');
  React.useEffect(() => {
    if (watchedAdminName) {
      const sanitized = watchedAdminName.toLowerCase().replace(/[^a-z0-9]/g, '');
      if (sanitized.length > 0) {
        setValue('adminEmail', `${sanitized}@yopmail.com`);
      }
    }
  }, [watchedAdminName, setValue]);

  // Handle local file selection to open Cropper Modal
  const handleFileChange = (e, target) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        setTempImageSrc(reader.result);
        setTargetUpload(target);
        setCropperOpen(true);
      };
      reader.readAsDataURL(file);
    }
  };

  // Submit dynamic crop simulation
  const handleCropSubmit = () => {
    if (targetUpload === 'logo') setLogoFile(tempImageSrc);
    if (targetUpload === 'loginLogo') setLoginLogoFile(tempImageSrc);
    if (targetUpload === 'cover') setCoverFile(tempImageSrc);
    setCropperOpen(false);
  };

  // Submit and provision tenant database
  const onRegisterClinic = async (data) => {
    const addLog = (msg, delay) => new Promise((resolve) => setTimeout(() => {
      setTerminalLogs((prev) => [...prev, msg]);
      resolve();
    }, delay));

    // EDIT MODE — update existing clinic details
    if (editingClinic) {
      setIsProvisioning(true);
      setWizardStep(4);
      setTerminalLogs(['[System] Initiating clinic registry update...']);
      try {
        await addLog('[System] Connecting to master database registry catalog...', 250);
        await addLog('[System] Committing updated profile settings and assets...', 350);

        await updateClinic({
          id: editingClinic.id,
          name: data.name,
          phone: data.phone,
          email: data.email,
          website: data.website,
          licenseNumber: data.licenseNumber,
          shortName: data.shortName,
          description: data.description,
          address: data.address,
          state: data.state,
          city: data.city,
          subArea: data.subArea,
          logo: logoFile,
          loginLogo: loginLogoFile,
          cover: coverFile,
          allowed_modules: AVAILABLE_MODULES.map(m => ({
            id: m.id,
            enabled: selectedModules.includes(m.id)
          }))
        }).unwrap();

        await addLog('✔ Clinic details updated successfully in registry!', 200);

        setTimeout(() => {
          setIsProvisioning(false);
          setTerminalLogs([]);
          reset();
          setLogoFile(null);
          setLoginLogoFile(null);
          setCoverFile(null);
          setEditingClinic(null);
          setSelectedState('Uttar Pradesh');
          setWizardStep(1);
          setActiveTab('list');
          setSelectedModules(AVAILABLE_MODULES.map(m => m.id));
          refetch();
        }, 1200);
      } catch (err) {
        setTerminalLogs((prev) => [
          ...prev,
          `❌ Update Failed: ${err.data?.message || err.message || 'Internal connection error.'}`,
        ]);
        setIsProvisioning(false);
      }
      return;
    }

    // NEW CLINIC — validate required fields manually before provisioning
    if (!data.clinicCode || data.clinicCode.trim().length < 2) {
      alert('Clinic Code is required (minimum 2 characters, Step 1).');
      setWizardStep(1);
      return;
    }
    if (!/^[a-z0-9-]+$/.test(data.clinicCode.trim())) {
      alert('Clinic Code must be lowercase alphanumeric with hyphens only.');
      setWizardStep(1);
      return;
    }
    if (!data.adminName || data.adminName.trim().length < 3) {
      alert('Administrator Name is required (minimum 3 characters). Go to Step 2.');
      setWizardStep(2);
      return;
    }
    if (!data.adminEmail || !data.adminEmail.includes('@')) {
      alert('A valid Administrator Email is required. Go to Step 2.');
      setWizardStep(2);
      return;
    }
    if (!data.adminPassword || data.adminPassword.length < 6) {
      alert('Administrator Password must be at least 6 characters. Go to Step 2.');
      setWizardStep(2);
      return;
    }

    setIsProvisioning(true);
    setWizardStep(4);
    setTerminalLogs(['[System] Initiating clinic database registry mapping...']);
    try {
      await addLog('[System] Preparing virtual PostgreSQL instance configuration...', 300);
      await addLog(`[Docker/PG] Executing query: CREATE DATABASE "${data.dbName}";`, 500);

      // Call backend register API passing customized dbName
      await registerClinic({
        name: data.name,
        clinic_code: data.clinicCode.trim(),
        db_name: data.dbName,
        adminName: data.adminName,
        adminEmail: data.adminEmail,
        adminPassword: data.adminPassword,
        phone: data.phone,
        email: data.email,
        website: data.website,
        licenseNumber: data.licenseNumber,
        shortName: data.shortName,
        description: data.description,
        address: data.address,
        state: data.state,
        city: data.city,
        subArea: data.subArea,
        logo: logoFile,
        loginLogo: loginLogoFile,
        cover: coverFile,
        allowed_modules: AVAILABLE_MODULES.map(m => ({
          id: m.id,
          enabled: selectedModules.includes(m.id)
        }))
      }).unwrap();

      await addLog('[Database] Dynamic database successfully mapped in PG server catalog.', 300);
      await addLog('[ORM] Establishing connection pool and syncing entity relations...', 400);
      await addLog('[Migration] Syncing User, Patient, Medicine, and Prescription models...', 450);
      await addLog('[Security] Salting and hashing secure credentials for root administrator...', 350);
      await addLog('[Registry] Seeding ROOT administrator record inside dynamic tenant DB...', 300);
      await addLog('✔ Provisioning completed successfully! Clinic Database is LIVE.', 200);

      setTimeout(() => {
        setIsProvisioning(false);
        setTerminalLogs([]);
        reset();
        setLogoFile(null);
        setLoginLogoFile(null);
        setCoverFile(null);
        setWizardStep(1);
        setActiveTab('list');
        setSelectedModules(AVAILABLE_MODULES.map(m => m.id));
        refetch();
      }, 1500);

    } catch (err) {
      setTerminalLogs((prev) => [
        ...prev,
        `❌ Setup Failed: ${err.data?.message || err.message || 'Internal connection error.'}`,
      ]);
      setIsProvisioning(false);
    }
  };

  const filteredClinics = clinics.filter(
    (c) =>
      c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.clinic_code.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="superadmin-dashboard" style={{ width: '100%' }}>


      {/* Primary Tab Headers */}
      <div className="tabs-header" style={{ display: 'flex', gap: '16px', borderBottom: '1px solid var(--border)', marginBottom: '24px', paddingBottom: '10px' }}>
        <button
          className={`tab-button ${activeTab === 'list' ? 'active' : ''}`}
          onClick={() => {
            if (!isProvisioning) {
              setActiveTab('list');
              setEditingClinic(null);
              reset();
              setLogoFile(null);
              setLoginLogoFile(null);
              setCoverFile(null);
              setSelectedState('Uttar Pradesh');
              setWizardStep(1);
              setSelectedModules(AVAILABLE_MODULES.map(m => m.id));
            }
          }}
          style={{ padding: '8px 16px', background: 'transparent', border: 'none', cursor: 'pointer', borderBottom: activeTab === 'list' ? '2px solid var(--primary)' : 'none', color: activeTab === 'list' ? 'var(--primary)' : 'var(--text-secondary)', fontWeight: 600 }}
        >
          <Building2 size={16} style={{ marginRight: '6px', verticalAlign: 'middle' }} />
          Clinics List
        </button>
        <button
          className={`tab-button ${activeTab === 'register' ? 'active' : ''}`}
          onClick={() => setActiveTab('register')}
          style={{ padding: '8px 16px', background: 'transparent', border: 'none', cursor: 'pointer', borderBottom: activeTab === 'register' ? '2px solid var(--primary)' : 'none', color: activeTab === 'register' ? 'var(--primary)' : 'var(--text-secondary)', fontWeight: 600 }}
        >
          <PlusCircle size={16} style={{ marginRight: '6px', verticalAlign: 'middle' }} />
          {editingClinic ? 'Edit Clinic Profile' : 'Register New Clinic'}
        </button>
      </div>

      {activeTab === 'list' ? (
        /* Registry list mode */
        <div className="clinics-list-pane">
          <div className="filter-bar" style={{ display: 'flex', gap: '12px', marginBottom: '20px' }}>
            <div className="cf-input-container" style={{ maxWidth: '400px' }}>
              <Search size={16} style={{ color: 'var(--text-secondary)' }} />
              <input
                type="text"
                placeholder="Search clinics..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{ border: 'none', outline: 'none', background: 'transparent', width: '100%', fontSize: '14px' }}
              />
            </div>
          </div>

          {isClinicsLoading ? (
            <div style={{ padding: '40px', color: 'var(--text-secondary)', textAlign: 'center' }}>Loading clinics registry...</div>
          ) : filteredClinics.length > 0 ? (
            <table className="reports-table" style={{ width: '100%', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '10px', overflow: 'hidden' }}>
              <thead>
                <tr style={{ background: 'var(--bg)' }}>
                  <th style={{ padding: '14px', textAlign: 'left', fontSize: '12px', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Clinic Name</th>
                  <th style={{ padding: '14px', textAlign: 'left', fontSize: '12px', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Clinic Code</th>
                  <th style={{ padding: '14px', textAlign: 'left', fontSize: '12px', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Phone</th>
                  <th style={{ padding: '14px', textAlign: 'left', fontSize: '12px', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Status</th>
                  <th style={{ padding: '14px', textAlign: 'left', fontSize: '12px', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Registered At</th>
                  <th style={{ padding: '14px', textAlign: 'left', fontSize: '12px', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredClinics.map((c) => (
                  <tr key={c.id} style={{ borderBottom: '1px solid var(--border)', transition: 'background 0.15s' }}>
                    <td style={{ padding: '14px', textAlign: 'left' }}>
                      <div style={{ fontWeight: 700, fontSize: '14px', color: 'var(--text)' }}>{c.name}</div>
                      {c.short_name && <div style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '2px' }}>{c.short_name}</div>}
                    </td>
                    <td style={{ padding: '14px', textAlign: 'left' }}>
                      <span style={{
                        display: 'inline-block',
                        background: 'rgba(99,102,241,0.1)',
                        color: 'var(--primary)',
                        border: '1px solid rgba(99,102,241,0.2)',
                        borderRadius: '6px',
                        padding: '3px 8px',
                        fontSize: '12px',
                        fontWeight: 700,
                        fontFamily: 'monospace',
                        letterSpacing: '0.02em'
                      }}>{c.clinic_code}</span>
                    </td>
                    <td style={{ padding: '14px', textAlign: 'left', fontSize: '13px', color: c.phone ? 'var(--text)' : 'var(--text-secondary)' }}>
                      {c.phone || '—'}
                    </td>
                    <td style={{ padding: '14px', textAlign: 'left' }}>
                      <span style={{ fontSize: '11px', padding: '4px 10px', borderRadius: '20px', fontWeight: 700, background: c.status ? '#dcfce7' : '#fee2e2', color: c.status ? '#16a34a' : '#ef4444' }}>
                        {c.status ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td style={{ padding: '14px', color: 'var(--text-secondary)', textAlign: 'left' }}>{new Date(c.createdAt || c.created_at).toLocaleDateString()}</td>
                    <td style={{ padding: '14px', textAlign: 'left' }}>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button
                          onClick={() => handleOpenEditModal(c)}
                          style={{
                            background: 'var(--bg)',
                            border: '1px solid var(--border)',
                            color: 'var(--text)',
                            padding: '6px 12px',
                            borderRadius: '8px',
                            cursor: 'pointer',
                            fontSize: '12px',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                            fontWeight: 600,
                            transition: 'all 0.2s'
                          }}
                        >
                          <Edit size={12} />
                          Edit
                        </button>

                        <button
                          disabled={isToggling}
                          onClick={() => handleToggleClinic(c.id)}
                          style={{
                            background: c.status ? 'rgba(239, 68, 68, 0.1)' : 'rgba(34, 197, 94, 0.1)',
                            border: '1px solid ' + (c.status ? 'var(--error)' : 'var(--success)'),
                            color: c.status ? 'var(--error)' : 'var(--success)',
                            padding: '6px 12px',
                            borderRadius: '8px',
                            cursor: 'pointer',
                            fontSize: '12px',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                            fontWeight: 600,
                            transition: 'all 0.2s',
                            opacity: isToggling ? 0.6 : 1
                          }}
                        >
                          {c.status ? <PowerOff size={12} /> : <Power size={12} />}
                          {c.status ? 'Deactivate' : 'Activate'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="glass-card" style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)' }}>
              No clinics registered yet. Click "Register New Clinic" to add your first tenant.
            </div>
          )}
        </div>
      ) : (
        /* Multi-step Registration Wizard */
        <div className="register-clinic-pane">
          {/* Step Progress Indicators */}
          <div className="wizard-progress-bar" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '32px', background: 'var(--surface)', padding: '16px', borderRadius: '12px', border: '1px solid var(--border)' }}>
            {[
              { num: 1, label: 'Clinic Info' },
              { num: 2, label: 'Access Credentials' },
              { num: 3, label: 'Contact details' },
              { num: 4, label: 'Preview & Provision' }
            ].map(s => (
              <div key={s.num} style={{ display: 'flex', alignItems: 'center', gap: '8px', opacity: wizardStep === s.num ? 1 : 0.5 }}>
                <span style={{
                  width: '28px',
                  height: '28px',
                  borderRadius: '50%',
                  background: wizardStep >= s.num ? 'var(--primary)' : 'var(--bg)',
                  color: wizardStep >= s.num ? '#fff' : 'var(--text-secondary)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 700,
                  fontSize: '13px'
                }}>{s.num}</span>
                <span style={{ fontWeight: 600, fontSize: '14px' }}>{s.label}</span>
              </div>
            ))}
          </div>

          <form onSubmit={handleSubmit(onRegisterClinic)}>
            <div style={{ display: 'grid', gridTemplateColumns: wizardStep === 4 && (isProvisioning || terminalLogs.length > 0) ? '1fr 1fr' : '1.3fr 0.7fr', gap: '30px' }}>

              {/* Form Input fields column */}
              <div className="glass-card" style={{ padding: '32px', textAlign: 'left' }}>

                {/* Step 1: Clinic Personal Info */}
                {wizardStep === 1 && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 700, borderBottom: '1px solid var(--border)', paddingBottom: '10px' }}>Clinic Info</h3>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                      <CFInput
                        {...register('name')}
                        label="Clinic Name"
                        placeholder="Enter Clinic Name"
                        error={errors.name?.message}
                      />
                      <CFInput
                        {...register('website')}
                        label="Website"
                        placeholder="e.g. https://myclinic.com"
                        error={errors.website?.message}
                      />
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                      <CFInput
                        {...register('clinicCode')}
                        label="Clinic Code"
                        placeholder="Enter Clinic Code"
                        error={errors.clinicCode?.message}
                        readOnly={!!editingClinic}
                        style={{ opacity: editingClinic ? 0.7 : 1 }}
                      />
                      <CFInput
                        {...register('dbName')}
                        label="Admin url (Database name)"
                        placeholder="Automatic database name prefix"
                        error={errors.dbName?.message}
                        readOnly={!!editingClinic}
                        style={{ opacity: editingClinic ? 0.7 : 1 }}
                      />
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px' }}>
                      <div className="cf-input-wrapper">
                        <label className="cf-input-label">Clinic Type</label>
                        <select {...register('clinicType')} className="cf-input-container" style={{ border: '1px solid var(--border)', width: '100%', outline: 'none' }}>
                          <option value="General">General Clinic</option>
                          <option value="Dental">Dental Clinic</option>
                          <option value="Eye">Eye Care</option>
                          <option value="Pediatric">Pediatrics</option>
                        </select>
                      </div>
                      <CFInput
                        {...register('licenseNumber')}
                        label="License Number"
                        placeholder="Affiliation Num."
                        error={errors.licenseNumber?.message}
                      />
                      <CFInput
                        {...register('shortName')}
                        label="Short Name"
                        placeholder="Short name"
                        error={errors.shortName?.message}
                      />
                    </div>

                    <div className="cf-input-wrapper">
                      <label className="cf-input-label">Clinic Description</label>
                      <textarea
                        {...register('description')}
                        placeholder="Write brief description..."
                        rows={4}
                        style={{ border: '1px solid var(--border)', borderRadius: '10px', padding: '12px', background: 'var(--surface)', fontSize: '14px', outline: 'none', resize: 'none' }}
                      />
                    </div>
                  </div>
                )}

                {/* Step 2: Access Role Credentials & Modules Access */}
                {wizardStep === 2 && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    {!editingClinic ? (
                      <>
                        <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 700, borderBottom: '1px solid var(--border)', paddingBottom: '10px' }}>Access Administrator Credentials</h3>

                        <CFInput
                          {...register('adminName')}
                          label="Primary Administrator Name"
                          placeholder="e.g. Dr. Alex Jenkins"
                          error={errors.adminName?.message}
                        />

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                          <CFInput
                            {...register('adminEmail')}
                            type="email"
                            label="Admin Login Email"
                            placeholder="za@yopmail.com"
                            error={errors.adminEmail?.message}
                          />
                          <CFInput
                            {...register('adminPassword')}
                            type="password"
                            label="Admin Password"
                            placeholder="••••••••"
                            error={errors.adminPassword?.message}
                          />
                        </div>
                      </>
                    ) : (
                      <div style={{ padding: '16px', background: 'rgba(99, 102, 241, 0.08)', borderRadius: '10px', border: '1px solid rgba(99, 102, 241, 0.2)', fontSize: '14px', color: 'var(--text-secondary)' }}>
                        Administrator credentials can only be set during new clinic registration.
                      </div>
                    )}

                    {/* Clinic Modules Section */}
                    <div style={{ marginTop: '24px', borderTop: '1px solid var(--border)', paddingTop: '20px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                        <h4 style={{ margin: 0, fontSize: '16px', fontWeight: 700 }}>Clinic Modules</h4>
                        <div style={{ display: 'flex', gap: '8px' }}>
                          <button
                            type="button"
                            onClick={() => setSelectedModules(AVAILABLE_MODULES.map(m => m.id))}
                            style={{ padding: '6px 12px', background: 'var(--primary)', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '12px', fontWeight: 600, transition: 'background 0.2s' }}
                          >
                            Select All
                          </button>
                          <button
                            type="button"
                            onClick={() => setSelectedModules([])}
                            style={{ padding: '6px 12px', background: 'var(--bg)', color: 'var(--text)', border: '1px solid var(--border)', borderRadius: '6px', cursor: 'pointer', fontSize: '12px', fontWeight: 600, transition: 'all 0.2s' }}
                          >
                            Deselect All
                          </button>
                        </div>
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                        {AVAILABLE_MODULES.map(mod => {
                          const isChecked = selectedModules.includes(mod.id);
                          return (
                            <label
                              key={mod.id}
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '10px',
                                padding: '12px 16px',
                                background: isChecked ? 'rgba(99, 102, 241, 0.06)' : 'var(--bg)',
                                border: isChecked ? '1px solid var(--primary)' : '1px solid var(--border)',
                                borderRadius: '10px',
                                cursor: 'pointer',
                                transition: 'all 0.2s',
                              }}
                            >
                              <input
                                type="checkbox"
                                checked={isChecked}
                                onChange={() => {
                                  if (isChecked) {
                                    setSelectedModules(selectedModules.filter(m => m !== mod.id));
                                  } else {
                                    setSelectedModules([...selectedModules, mod.id]);
                                  }
                                }}
                                style={{ width: '16px', height: '16px', accentColor: 'var(--primary)' }}
                              />
                              <span style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text)' }}>{mod.label}</span>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}

                {/* Step 3: Contact details */}
                {wizardStep === 3 && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 700, borderBottom: '1px solid var(--border)', paddingBottom: '10px' }}>Contact Info</h3>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                      <CFInput
                        {...register('phone')}
                        label="Phone Number"
                        placeholder="Phone"
                        error={errors.phone?.message}
                      />
                      <CFInput
                        {...register('email')}
                        label="Public Contact Email"
                        placeholder="Email"
                        error={errors.email?.message}
                      />
                    </div>

                    <div className="cf-input-wrapper">
                      <label className="cf-input-label">Address</label>
                      <textarea
                        {...register('address')}
                        placeholder="Text area example"
                        rows={3}
                        style={{ border: '1px solid var(--border)', borderRadius: '10px', padding: '12px', background: 'var(--surface)', fontSize: '14px', outline: 'none', resize: 'none' }}
                      />
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px' }}>
                      <div className="cf-input-wrapper">
                        <label className="cf-input-label">State</label>
                        <select
                          {...register('state')}
                          className="cf-input-container"
                          style={{ border: '1px solid var(--border)', width: '100%', outline: 'none' }}
                          onChange={(e) => {
                            const selected = e.target.value;
                            setValue('state', selected);
                            setSelectedState(selected);
                            setValue('city', ''); // clear city selection
                          }}
                        >
                          <option value="">Select State</option>
                          {Object.keys(INDIAN_STATES_CITIES)
                            .filter(state => state === 'Uttar Pradesh' || state === selectedState)
                            .map(state => (
                              <option key={state} value={state}>{state}</option>
                            ))
                          }
                        </select>
                      </div>

                      <div className="cf-input-wrapper">
                        <label className="cf-input-label">City</label>
                        <select
                          {...register('city')}
                          className="cf-input-container"
                          style={{ border: '1px solid var(--border)', width: '100%', outline: 'none' }}
                          disabled={!selectedState}
                          onChange={(e) => {
                            setValue('city', e.target.value);
                          }}
                        >
                          <option value="">Select City</option>
                          {selectedState && INDIAN_STATES_CITIES[selectedState]?.map(city => (
                            <option key={city} value={city}>{city}</option>
                          ))}
                        </select>
                      </div>

                      <CFInput {...register('subArea')} label="Sub Area" placeholder="Select Area" />
                    </div>
                  </div>
                )}

                {/* Step 4: Preview Details */}
                {wizardStep === 4 && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 700, borderBottom: '1px solid var(--border)', paddingBottom: '10px' }}>
                      {editingClinic ? 'Review Clinic Updates' : 'Review Clinic Setup'}
                    </h3>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', fontSize: '14px' }}>
                      <div><strong style={{ color: 'var(--text-secondary)' }}>Clinic Name:</strong> <p style={{ margin: '4px 0 0', fontWeight: 600 }}>{watch('name')}</p></div>
                      <div><strong style={{ color: 'var(--text-secondary)' }}>Clinic Code:</strong> <p style={{ margin: '4px 0 0', fontWeight: 600 }}>{watch('clinicCode')}</p></div>
                      <div><strong style={{ color: 'var(--text-secondary)' }}>Database url:</strong> <p style={{ margin: '4px 0 0', fontWeight: 600 }}>{watch('dbName')}</p></div>
                      {!editingClinic && (
                        <>
                          <div><strong style={{ color: 'var(--text-secondary)' }}>Admin Name:</strong> <p style={{ margin: '4px 0 0', fontWeight: 600 }}>{watch('adminName')}</p></div>
                          <div><strong style={{ color: 'var(--text-secondary)' }}>Admin Email:</strong> <p style={{ margin: '4px 0 0', fontWeight: 600 }}>{watch('adminEmail')}</p></div>
                        </>
                      )}
                    </div>

                    {!isProvisioning && (
                      <CFButton type="submit" variant="primary" icon={Save} style={{ height: '46px', marginTop: '20px', justifyContent: 'center' }}>
                        {editingClinic ? 'Save Changes' : 'Register & Provision Database'}
                      </CFButton>
                    )}
                  </div>
                )}

                {/* Wizard navigation footer */}
                <div className="wizard-footer" style={{ display: 'flex', justifyContent: 'space-between', marginTop: '30px', borderTop: '1px solid var(--border)', paddingTop: '20px' }}>
                  {wizardStep > 1 ? (
                    <CFButton type="button" variant="secondary" icon={ChevronLeft} onClick={handleWizardPrev} disabled={isProvisioning}>
                      Previous
                    </CFButton>
                  ) : <div />}

                  {wizardStep < 4 ? (
                    <CFButton type="button" variant="primary" icon={ChevronRight} onClick={handleWizardNext}>
                      Next
                    </CFButton>
                  ) : null}
                </div>
              </div>

              {/* Right column: Image upload placeholders & terminal (Step 4 only) */}
              <div className="right-upload-panel" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                {wizardStep === 4 && (isProvisioning || terminalLogs.length > 0) ? (
                  /* Provision logs terminal console */
                  <div className="glass-card" style={{ padding: '24px', background: '#09090b', color: '#10b981', fontFamily: 'monospace', fontSize: '13px', borderRadius: '16px', textAlign: 'left', minHeight: '340px', display: 'flex', flexDirection: 'column' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#fafafa', borderBottom: '1px solid #27272a', paddingBottom: '12px', marginBottom: '16px' }}>
                      <Terminal size={18} />
                      <span style={{ fontWeight: 600 }}>Provisioning Terminal</span>
                    </div>
                    <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      {terminalLogs.map((log, index) => (
                        <div key={index} style={{ color: log.includes('❌') ? '#ef4444' : log.includes('✔') ? '#10b981' : '#a1a1aa' }}>
                          {log}
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  /* Logos and Cover Upload panel */
                  <div className="glass-card" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 700, borderBottom: '1px solid var(--border)', paddingBottom: '8px', textAlign: 'left' }}>Media Attachments</h3>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                      {/* Logo selector box */}
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', textAlign: 'left' }}>
                        <label className="cf-input-label">Clinic Logo</label>
                        <div style={{
                          height: '110px',
                          border: '2px dashed var(--border)',
                          borderRadius: '10px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          position: 'relative',
                          cursor: 'pointer',
                          overflow: 'hidden',
                          background: logoFile ? 'none' : 'var(--bg)'
                        }} onClick={() => document.getElementById('logoInput').click()}>
                          {logoFile ? (
                            <img src={logoFile} alt="Logo" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                          ) : (
                            <span style={{ fontSize: '28px', color: 'var(--text-secondary)' }}>+</span>
                          )}
                          <input type="file" id="logoInput" accept="image/*" style={{ display: 'none' }} onChange={(e) => handleFileChange(e, 'logo')} />
                        </div>
                      </div>

                      {/* Login screen logo selector box */}
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', textAlign: 'left' }}>
                        <label className="cf-input-label">Login Screen Logo</label>
                        <div style={{
                          height: '110px',
                          border: '2px dashed var(--border)',
                          borderRadius: '10px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          position: 'relative',
                          cursor: 'pointer',
                          overflow: 'hidden',
                          background: loginLogoFile ? 'none' : 'var(--bg)'
                        }} onClick={() => document.getElementById('loginLogoInput').click()}>
                          {loginLogoFile ? (
                            <img src={loginLogoFile} alt="Login Logo" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                          ) : (
                            <span style={{ fontSize: '28px', color: 'var(--text-secondary)' }}>+</span>
                          )}
                          <input type="file" id="loginLogoInput" accept="image/*" style={{ display: 'none' }} onChange={(e) => handleFileChange(e, 'loginLogo')} />
                        </div>
                      </div>
                    </div>

                    {/* Cover image selector box */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', textAlign: 'left' }}>
                      <label className="cf-input-label">Clinic Cover Image</label>
                      <div style={{
                        height: '130px',
                        border: '2px dashed var(--border)',
                        borderRadius: '10px',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '6px',
                        cursor: 'pointer',
                        overflow: 'hidden',
                        background: coverFile ? 'none' : 'var(--bg)',
                        color: 'var(--text-secondary)'
                      }} onClick={() => document.getElementById('coverInput').click()}>
                        {coverFile ? (
                          <img src={coverFile} alt="Cover" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        ) : (
                          <>
                            <ImageIcon size={32} />
                            <span style={{ fontSize: '12px' }}>Upload Cover</span>
                          </>
                        )}
                        <input type="file" id="coverInput" accept="image/*" style={{ display: 'none' }} onChange={(e) => handleFileChange(e, 'cover')} />
                      </div>
                    </div>
                  </div>
                )}
              </div>

            </div>
          </form>
        </div>
      )}

      {/* Dynamic Image Cropper Dialog */}
      {cropperOpen && (
        <div className="modal-overlay" style={{ background: 'rgba(0, 0, 0, 0.65)' }}>
          <div className="modal-content glass" style={{ maxWidth: '500px', padding: '24px', background: '#27272a', color: '#fff', border: '1px solid #3f3f46' }}>
            <div className="modal-header" style={{ borderBottom: '1px solid #3f3f46', paddingBottom: '12px', marginBottom: '16px' }}>
              <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Crop size={20} /> Crop & Adjust Attachment
              </h3>
            </div>

            <div style={{ background: '#09090b', borderRadius: '12px', padding: '16px', display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '300px', position: 'relative' }}>
              <img src={tempImageSrc} alt="Temp source" style={{ maxWidth: '100%', maxHeight: '350px', objectFit: 'contain' }} />

              {/* Dotted Crop Frame overlay mimicking screenshots */}
              <div style={{
                position: 'absolute',
                top: '50px',
                left: '70px',
                right: '70px',
                bottom: '50px',
                border: '2px dashed #fff',
                pointerEvents: 'none',
                boxShadow: '0 0 0 9999px rgba(0,0,0,0.5)'
              }} />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '20px', borderTop: '1px solid #3f3f46', paddingTop: '16px' }}>
              <button
                onClick={() => setCropperOpen(false)}
                style={{ background: '#ef4444', color: '#fff', border: 'none', padding: '8px 16px', borderRadius: '6px', fontWeight: 600, cursor: 'pointer' }}
              >
                Close
              </button>
              <button
                onClick={handleCropSubmit}
                style={{ background: '#2563eb', color: '#fff', border: 'none', padding: '8px 16px', borderRadius: '6px', fontWeight: 600, cursor: 'pointer' }}
              >
                Submit
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SuperAdminDashboard;
