import React, { useState, useRef, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  UserPlus, User, Phone, Mail, MapPin, Calendar, Briefcase,
  ShieldCheck, Lock, Camera, ChevronRight, ChevronLeft,
  CheckCircle, Save, Eye, EyeOff, Hash, GraduationCap, Heart, Loader2
} from 'lucide-react';
import { useCreateStaffMutation, useUpdateStaffMutation, useGetStaffByIdQuery } from '../../../services/staffApi';
import { useGetRolesQuery } from '../../../services/roleApi';

// ─── Shared Helpers ──────────────────────────────────────────────────────────
const inputStyle = {
  width: '100%', padding: '10px 12px', borderRadius: '8px',
  border: '1.5px solid var(--border)', background: 'var(--bg)',
  color: 'var(--text)', fontSize: '13px', outline: 'none',
  transition: 'border-color 0.2s', fontFamily: 'inherit', boxSizing: 'border-box',
};
const selectStyle = { ...inputStyle, appearance: 'none', cursor: 'pointer' };

const Field = ({ label, required, span2, children }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', gridColumn: span2 ? 'span 2' : 'span 1' }}>
    <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
      {label}{required && <span style={{ color: '#ef4444', marginLeft: '3px' }}>*</span>}
    </label>
    {children}
  </div>
);

const SectionCard = ({ title, icon: Icon, children, cols = 2 }) => (
  <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '12px', overflow: 'hidden', marginBottom: '20px' }}>
    <div style={{ padding: '12px 18px', background: 'var(--bg)', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: '8px' }}>
      {Icon && <Icon size={15} style={{ color: 'var(--primary)' }} />}
      <span style={{ fontSize: '13px', fontWeight: 700 }}>{title}</span>
    </div>
    <div style={{ padding: '20px 18px', display: 'grid', gridTemplateColumns: `repeat(${cols}, 1fr)`, gap: '16px' }}>
      {children}
    </div>
  </div>
);

// ─── Step Progress Bar ───────────────────────────────────────────────────────
const STEPS = ['Personal Details', 'Professional Info', 'Account & Access', 'Review'];

const StepBar = ({ current }) => (
  <div style={{ display: 'flex', alignItems: 'center', marginBottom: '32px' }}>
    {STEPS.map((s, i) => {
      const done = i < current; const active = i === current;
      return (
        <React.Fragment key={i}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px' }}>
            <div style={{
              width: '38px', height: '38px', borderRadius: '50%',
              background: done ? 'var(--primary)' : active ? 'var(--primary-glow)' : 'var(--bg)',
              border: `2px solid ${done || active ? 'var(--primary)' : 'var(--border)'}`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: done ? '#fff' : active ? 'var(--primary)' : 'var(--text-secondary)',
              fontWeight: 700, fontSize: '14px', transition: 'all 0.3s',
            }}>
              {done ? <CheckCircle size={18} /> : i + 1}
            </div>
            <span style={{ fontSize: '11px', fontWeight: active ? 700 : 500, color: active ? 'var(--primary)' : 'var(--text-secondary)', whiteSpace: 'nowrap' }}>{s}</span>
          </div>
          {i < STEPS.length - 1 && (
            <div style={{ flex: 1, height: '2px', background: done ? 'var(--primary)' : 'var(--border)', margin: '0 8px', marginBottom: '22px', transition: 'background 0.3s' }} />
          )}
        </React.Fragment>
      );
    })}
  </div>
);

// ─── Constants ───────────────────────────────────────────────────────────────
const DEPARTMENTS = ['General Medicine', 'Paediatrics', 'Gynaecology', 'Orthopaedics', 'Dermatology', 'ENT', 'Ophthalmology', 'Pharmacy', 'Laboratory', 'Radiology', 'Administration', 'Accounts'];
const QUALIFICATION = ['MBBS', 'MD', 'MS', 'BDS', 'MDS', 'BAMS', 'BHMS', 'BPharm', 'MPharm', 'GNM', 'ANM', 'B.Sc Nursing', 'M.Sc Nursing', 'DMLT', 'BMLT', 'Diploma', 'Other'];
const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const SHIFT = ['Morning (8am–2pm)', 'Evening (2pm–8pm)', 'Night (8pm–8am)', 'Full Day', 'Rotational'];

const initial = {
  // Step 1
  firstName: '', lastName: '', dob: '', gender: '', bloodGroup: '',
  phone: '', altPhone: '', email: '', aadhaar: '', photo: null,
  address: '', city: '', state: '', pincode: '',
  emergencyContact: '', emergencyPhone: '', emergencyRelation: '',
  // Step 2
  role_id: '', department: '', qualification: '', specialization: '',
  registrationNo: '', experience: '', joinDate: new Date().toISOString().split('T')[0],
  shift: 'Full Day', salary: '', salaryType: 'Monthly',
  // Step 3
  loginEmail: '', loginPassword: '', confirmPassword: '',
  canLogin: true,
};

export const StaffFormPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = !!id;

  const [step, setStep] = useState(0);
  const [form, setForm] = useState(initial);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [showPass, setShowPass] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  
  const [createStaff, { isLoading: isCreating }] = useCreateStaffMutation();
  const [updateStaff, { isLoading: isUpdating }] = useUpdateStaffMutation();
  
  const { data: staffData, isLoading: isFetching } = useGetStaffByIdQuery(id, { skip: !isEdit });
  const { data: rolesData, isLoading: isRolesLoading } = useGetRolesQuery();
  const roles = rolesData?.data || [];
  
  const photoRef = useRef();

  const isLoading = isCreating || isUpdating;

  useEffect(() => {
    if (isEdit && staffData?.data) {
      const u = staffData.data;
      const p = u.staff_profile || {};
      
      const parts = u.name.split(' ');
      const firstName = parts[0];
      const lastName = parts.slice(1).join(' ');

      setForm({
        firstName: firstName || '',
        lastName: lastName || '',
        dob: p.dob || '',
        gender: p.gender || '',
        bloodGroup: p.blood_group || '',
        phone: p.phone || '',
        altPhone: p.alt_phone || '',
        email: u.email || '',
        aadhaar: p.aadhaar || '',
        address: p.address || '',
        city: p.city || '',
        state: p.state || '',
        pincode: p.pincode || '',
        emergencyContact: p.emergency_contact_name || '',
        emergencyPhone: p.emergency_contact_phone || '',
        emergencyRelation: p.emergency_contact_relation || '',
        role_id: u.role_id || '',
        department: p.department || '',
        qualification: p.qualification || '',
        specialization: p.specialization || '',
        registrationNo: p.registration_number || '',
        experience: p.experience_years || '',
        joinDate: p.join_date ? new Date(p.join_date).toISOString().split('T')[0] : '',
        shift: p.shift || 'Full Day',
        salary: p.salary || '',
        salaryType: p.salary_type || 'Monthly',
        loginEmail: u.email || '',
        loginPassword: '',
        confirmPassword: '',
        canLogin: u.role !== 'SWEEPER_PEON', // just a heuristic
      });
    }
  }, [isEdit, staffData]);

  const set = (k) => (ev) => setForm((p) => ({ ...p, [k]: ev.target.value }));
  const setV = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  const handlePhoto = (ev) => {
    const f = ev.target.files[0]; if (!f) return;
    setV('photo', f);
    const reader = new FileReader();
    reader.onload = (r) => setPhotoPreview(r.target.result);
    reader.readAsDataURL(f);
  };

  // Auto-fill login email from personal email
  const handlePersonalEmail = (ev) => {
    const val = ev.target.value;
    setV('email', val);
    if (!form.loginEmail) setV('loginEmail', val);
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    
    // Only check password logic on Create
    if (!isEdit && form.canLogin && form.loginPassword !== form.confirmPassword) { 
      alert('Passwords do not match!'); 
      return; 
    }
    
    try {
      const payload = { ...form };
      if (!isEdit && !payload.canLogin) {
        delete payload.loginPassword;
        delete payload.confirmPassword;
        delete payload.loginEmail;
      }
      delete payload.photo;
      
      if (isEdit) {
        await updateStaff({ id, ...payload }).unwrap();
        navigate('/app/staff'); // Redirect back to list immediately on edit
      } else {
        await createStaff(payload).unwrap();
        setSubmitted(true);
      }
    } catch (err) {
      console.error('Failed to save staff:', err);
      alert(err?.data?.message || 'Failed to save staff member.');
    }
  };

  if (submitted) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '80px 20px', textAlign: 'center' }}>
        <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: '#dcfce7', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '20px' }}>
          <CheckCircle size={40} style={{ color: '#16a34a' }} />
        </div>
        <h2 style={{ fontSize: '24px', fontWeight: 700, marginBottom: '8px' }}>Staff Member Added!</h2>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '28px' }}>
          <strong>{form.firstName} {form.lastName}</strong> ({form.role}) has been successfully onboarded.
        </p>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button onClick={() => { setForm(initial); setStep(0); setSubmitted(false); setPhotoPreview(null); }}
            style={{ padding: '10px 24px', background: 'var(--primary)', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 600, cursor: 'pointer', fontSize: '14px' }}>
            Add Another Staff
          </button>
          <button onClick={() => window.history.back()}
            style={{ padding: '10px 24px', background: 'var(--bg)', color: 'var(--text)', border: '1px solid var(--border)', borderRadius: '8px', fontWeight: 600, cursor: 'pointer', fontSize: '14px' }}>
            View Staff List
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '860px', margin: '0 auto', padding: '8px' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '28px' }}>
        <div style={{ width: '42px', height: '42px', borderRadius: '10px', background: 'rgba(99,102,241,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <UserPlus size={20} style={{ color: 'var(--primary)' }} />
        </div>
        <div>
          <h1 style={{ margin: 0, fontSize: '22px', fontWeight: 700 }}>{isEdit ? 'Edit Staff Member' : 'Onboard New Staff Member'}</h1>
          <p style={{ margin: 0, fontSize: '13px', color: 'var(--text-secondary)' }}>{isEdit ? 'Update staff profile and credentials' : 'Complete all steps to create a staff profile and system login'}</p>
        </div>
      </div>

      <StepBar current={step} />

      <form onSubmit={handleSubmit}>

        {/* ── STEP 0: Personal Details ──────────────────────────────────── */}
        {step === 0 && (
          <div style={{ display: 'flex', gap: '20px' }}>
            <div style={{ flex: 1 }}>
              <SectionCard title="Basic Information" icon={User}>
                <Field label="First Name" required>
                  <input style={inputStyle} placeholder="First name" value={form.firstName} onChange={set('firstName')} required />
                </Field>
                <Field label="Last Name" required>
                  <input style={inputStyle} placeholder="Last name" value={form.lastName} onChange={set('lastName')} required />
                </Field>
                <Field label="Gender" required>
                  <div style={{ display: 'flex', gap: '16px', padding: '10px 0' }}>
                    {['Male', 'Female', 'Other'].map((g) => (
                      <label key={g} style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer', fontSize: '13px', fontWeight: 500 }}>
                        <input type="radio" name="gender" value={g} checked={form.gender === g} onChange={() => setV('gender', g)}
                          style={{ accentColor: 'var(--primary)', width: '15px', height: '15px' }} />
                        {g}
                      </label>
                    ))}
                  </div>
                </Field>
                <Field label="Date of Birth" required>
                  <input type="date" style={inputStyle} value={form.dob} onChange={set('dob')} required />
                </Field>
                <Field label="Blood Group">
                  <select style={selectStyle} value={form.bloodGroup} onChange={set('bloodGroup')}>
                    <option value="">Select...</option>
                    {BLOOD_GROUPS.map((b) => <option key={b}>{b}</option>)}
                  </select>
                </Field>
                <Field label="Aadhaar Number">
                  <input style={inputStyle} placeholder="XXXX XXXX XXXX" value={form.aadhaar} onChange={set('aadhaar')} maxLength={14} />
                </Field>
              </SectionCard>

              <SectionCard title="Contact & Address" icon={Phone}>
                <Field label="Mobile Number" required>
                  <input style={inputStyle} type="tel" maxLength={10} placeholder="+91 XXXXX XXXXX" value={form.phone} onChange={set('phone')} required />
                </Field>
                <Field label="Alternate Phone">
                  <input style={inputStyle} type="tel" maxLength={10} placeholder="Optional" value={form.altPhone} onChange={set('altPhone')} />
                </Field>
                <Field label="Personal Email" required>
                  <input style={inputStyle} type="email" placeholder="staff@email.com" value={form.email} onChange={handlePersonalEmail} required />
                </Field>
                <div style={{ gridColumn: 'span 2' }}>
                  <Field label="Address" required>
                    <input style={inputStyle} placeholder="House No., Street, Area" value={form.address} onChange={set('address')} required />
                  </Field>
                </div>
                <Field label="City" required>
                  <input style={inputStyle} placeholder="City" value={form.city} onChange={set('city')} required />
                </Field>
                <Field label="State">
                  <input style={inputStyle} placeholder="State" value={form.state} onChange={set('state')} />
                </Field>
                <Field label="PIN Code">
                  <input style={inputStyle} placeholder="XXXXXX" value={form.pincode} onChange={set('pincode')} maxLength={6} />
                </Field>
              </SectionCard>

              <SectionCard title="Emergency Contact" icon={Heart}>
                <Field label="Emergency Contact Name" required>
                  <input style={inputStyle} placeholder="Full name" value={form.emergencyContact} onChange={set('emergencyContact')} required />
                </Field>
                <Field label="Relation">
                  <select style={selectStyle} value={form.emergencyRelation} onChange={set('emergencyRelation')}>
                    <option value="">Select...</option>
                    {['Father', 'Mother', 'Spouse', 'Sibling', 'Friend', 'Other'].map((r) => <option key={r}>{r}</option>)}
                  </select>
                </Field>
                <Field label="Emergency Phone" required>
                  <input style={inputStyle} type="tel" maxLength={10} placeholder="+91 XXXXX XXXXX" value={form.emergencyPhone} onChange={set('emergencyPhone')} required />
                </Field>
              </SectionCard>
            </div>

            {/* Photo */}
            <div style={{ width: '160px', flexShrink: 0 }}>
              <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '8px' }}>Staff Photo</div>
              <div onClick={() => photoRef.current?.click()}
                style={{ width: '150px', height: '170px', borderRadius: '12px', border: '2px dashed var(--border)', background: 'var(--bg)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', overflow: 'hidden', gap: '8px' }}>
                {photoPreview
                  ? <img src={photoPreview} alt="staff" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  : <><Camera size={28} style={{ color: 'var(--text-secondary)' }} /><span style={{ fontSize: '11px', color: 'var(--text-secondary)', textAlign: 'center', padding: '0 8px' }}>Click to upload</span></>}
              </div>
              <input ref={photoRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handlePhoto} />
            </div>
          </div>
        )}

        {/* ── STEP 1: Professional Info ─────────────────────────────────── */}
        {step === 1 && (
          <>
            <SectionCard title="Role & Department" icon={Briefcase} cols={2}>
              <Field label="Staff Role / Designation" required>
                <select style={selectStyle} value={form.role_id} onChange={set('role_id')} required>
                  <option value="">Select role...</option>
                  {roles.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Department" required>
                <select style={selectStyle} value={form.department} onChange={set('department')} required>
                  <option value="">Select department...</option>
                  {DEPARTMENTS.map((d) => <option key={d}>{d}</option>)}
                </select>
              </Field>
              <Field label="Specialization">
                <input style={inputStyle} placeholder="e.g. Cardiologist, Paediatrician" value={form.specialization} onChange={set('specialization')} />
              </Field>
              <Field label="Registration / License No.">
                <input style={inputStyle} placeholder="Medical council reg. no." value={form.registrationNo} onChange={set('registrationNo')} />
              </Field>
            </SectionCard>

            <SectionCard title="Qualification & Experience" icon={GraduationCap} cols={2}>
              <Field label="Highest Qualification" required>
                <select style={selectStyle} value={form.qualification} onChange={set('qualification')} required>
                  <option value="">Select...</option>
                  {QUALIFICATION.map((q) => <option key={q}>{q}</option>)}
                </select>
              </Field>
              <Field label="Years of Experience">
                <input style={inputStyle} type="number" min="0" placeholder="e.g. 5" value={form.experience} onChange={set('experience')} />
              </Field>
            </SectionCard>

            <SectionCard title="Employment Details" icon={Hash} cols={3}>
              <Field label="Date of Joining" required>
                <input type="date" style={inputStyle} value={form.joinDate} onChange={set('joinDate')} required />
              </Field>
              <Field label="Work Shift">
                <select style={selectStyle} value={form.shift} onChange={set('shift')}>
                  {SHIFT.map((s) => <option key={s}>{s}</option>)}
                </select>
              </Field>
              <Field label="Salary Type">
                <select style={selectStyle} value={form.salaryType} onChange={set('salaryType')}>
                  {['Monthly', 'Weekly', 'Daily', 'Hourly', 'Contract'].map((t) => <option key={t}>{t}</option>)}
                </select>
              </Field>
              <Field label="Salary Amount (₹)" required>
                <input style={inputStyle} type="number" step="100" placeholder="e.g. 25000" value={form.salary} onChange={set('salary')} required />
              </Field>
            </SectionCard>
          </>
        )}

        {/* ── STEP 2: Account & Access ──────────────────────────────────── */}
        {step === 2 && (
          <>
            <SectionCard title="System Login Access" icon={ShieldCheck} cols={1}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '4px 0', gridColumn: 'span 1' }}>
                <div
                  onClick={() => setV('canLogin', !form.canLogin)}
                  style={{
                    width: '44px', height: '24px', borderRadius: '12px',
                    background: form.canLogin ? 'var(--primary)' : 'var(--border)',
                    position: 'relative', cursor: 'pointer', transition: 'background 0.25s',
                    flexShrink: 0,
                  }}>
                  <div style={{
                    position: 'absolute', top: '3px', left: form.canLogin ? '23px' : '3px',
                    width: '18px', height: '18px', borderRadius: '50%', background: '#fff',
                    transition: 'left 0.25s',
                  }} />
                </div>
                <div>
                  <p style={{ margin: 0, fontSize: '14px', fontWeight: 600 }}>Enable System Login</p>
                  <p style={{ margin: 0, fontSize: '12px', color: 'var(--text-secondary)' }}>
                    Allow this staff member to log into the clinic dashboard
                  </p>
                </div>
              </div>
            </SectionCard>

            {form.canLogin && (
              <SectionCard title="Login Credentials" icon={Lock} cols={2}>
                <Field label="Login Email" required span2>
                  <input style={inputStyle} type="email" placeholder="staff@clinic.com" value={form.loginEmail} onChange={set('loginEmail')} required={form.canLogin} />
                </Field>
                {!isEdit && (
                  <>
                    <Field label="Password" required>
                      <div style={{ position: 'relative' }}>
                        <input
                          style={{ ...inputStyle, paddingRight: '40px' }}
                          type={showPass ? 'text' : 'password'}
                          placeholder="Min 6 characters"
                          value={form.loginPassword}
                          onChange={set('loginPassword')}
                          required={form.canLogin}
                        />
                        <button type="button" onClick={() => setShowPass((p) => !p)}
                          style={{ position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)' }}>
                          {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                        </button>
                      </div>
                    </Field>
                    <Field label="Confirm Password" required>
                      <input style={inputStyle} type="password" placeholder="Re-enter password" value={form.confirmPassword} onChange={set('confirmPassword')} required={form.canLogin} />
                    </Field>
                    {form.loginPassword && form.confirmPassword && form.loginPassword !== form.confirmPassword && (
                      <div style={{ gridColumn: 'span 2', padding: '10px 14px', background: '#fef2f2', border: '1px solid #fca5a5', borderRadius: '8px', fontSize: '13px', color: '#dc2626' }}>
                        ⚠ Passwords do not match
                      </div>
                    )}
                  </>
                )}

                {/* Role note */}
                <div style={{ gridColumn: 'span 2', padding: '12px 14px', background: 'var(--primary-glow)', borderRadius: '8px', fontSize: '13px', color: 'var(--primary)', fontWeight: 500 }}>
                  <ShieldCheck size={14} style={{ marginRight: '6px', verticalAlign: 'middle' }} />
                  This account will be {isEdit ? 'kept' : 'created'} with permissions based on the selected role (<strong>{roles.find(r => r.id === form.role_id)?.name || 'staff'}</strong>).
                </div>
              </SectionCard>
            )}
          </>
        )}

        {/* ── STEP 3: Review ─────────────────────────────────────────────── */}
        {step === 3 && (
          <div className="glass-card" style={{ padding: '24px', marginBottom: '20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '24px' }}>
              <div style={{ width: '64px', height: '72px', borderRadius: '10px', overflow: 'hidden', border: '2px solid var(--border)', background: 'var(--bg)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {photoPreview ? <img src={photoPreview} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <User size={28} style={{ color: 'var(--text-secondary)' }} />}
              </div>
              <div>
                <h3 style={{ margin: 0, fontSize: '20px', fontWeight: 700 }}>{form.firstName || '—'} {form.lastName}</h3>
                <p style={{ margin: '4px 0 0', color: 'var(--text-secondary)', fontSize: '13px' }}>{roles.find(r => r.id === form.role_id)?.name || ''} · {form.department}</p>
                <span style={{ display: 'inline-block', marginTop: '6px', background: 'var(--primary-glow)', color: 'var(--primary)', padding: '2px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: 700 }}>
                  {form.canLogin ? 'Login Enabled' : 'No System Access'}
                </span>
              </div>
            </div>

            {[
              { label: 'Gender / DOB', value: `${form.gender} · ${form.dob || '—'}` },
              { label: 'Mobile', value: form.phone },
              { label: 'Email', value: form.email || '—' },
              { label: 'Address', value: [form.address, form.city, form.state, form.pincode].filter(Boolean).join(', ') || '—' },
              { label: 'Emergency Contact', value: form.emergencyContact ? `${form.emergencyContact} (${form.emergencyRelation}) · ${form.emergencyPhone}` : '—' },
              { label: 'Qualification', value: form.qualification || '—' },
              { label: 'Specialization', value: form.specialization || '—' },
              { label: 'Joining Date', value: form.joinDate },
              { label: 'Shift', value: form.shift },
              { label: 'Salary', value: form.salary ? `₹${form.salary} / ${form.salaryType}` : '—' },
              { label: 'Login Email', value: form.canLogin ? form.loginEmail || '—' : 'No login access' },
            ].map(({ label, value }) => (
              <div key={label} style={{ display: 'flex', padding: '10px 0', borderBottom: '1px solid var(--border)', gap: '16px' }}>
                <span style={{ width: '170px', flexShrink: 0, fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase' }}>{label}</span>
                <span style={{ fontSize: '13px', color: 'var(--text)' }}>{value}</span>
              </div>
            ))}
          </div>
        )}

        {/* Navigation */}
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '8px', paddingTop: '20px', borderTop: '1px solid var(--border)' }}>
          <button type="button" onClick={() => setStep((s) => s - 1)} disabled={step === 0}
            style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '10px 22px', background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: '8px', fontWeight: 600, cursor: step === 0 ? 'not-allowed' : 'pointer', opacity: step === 0 ? 0.4 : 1, fontSize: '14px', color: 'var(--text)' }}>
            <ChevronLeft size={16} /> Previous
          </button>
          {step < STEPS.length - 1 ? (
            <button type="button" onClick={() => setStep((s) => s + 1)}
              style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '10px 26px', background: 'var(--primary)', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 600, cursor: 'pointer', fontSize: '14px' }}>
              Next <ChevronRight size={16} />
            </button>
          ) : (
            <button type="submit" disabled={isLoading} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 24px', background: 'var(--primary)', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 600, cursor: isLoading ? 'not-allowed' : 'pointer', fontSize: '14px', opacity: isLoading ? 0.7 : 1 }}>
              {isLoading ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
              {isLoading ? 'Saving...' : (isEdit ? 'Update Staff Member' : 'Save & Onboard')}
            </button>
          )}
        </div>
      </form>
    </div>
  );
};

export default StaffFormPage;
