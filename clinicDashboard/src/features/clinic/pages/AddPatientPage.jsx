import React, { useState, useRef } from 'react';
import {
  User, Phone, Mail, MapPin, Calendar, Heart, Droplets,
  Camera, ChevronRight, ChevronLeft, CheckCircle, Save,
  UserPlus, FileText, Activity, Home
} from 'lucide-react';

// ─── Step Progress Bar ───────────────────────────────────────────────────────
const StepBar = ({ current, steps }) => (
  <div style={{ display: 'flex', alignItems: 'center', marginBottom: '32px' }}>
    {steps.map((s, i) => {
      const done = i < current;
      const active = i === current;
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
            <span style={{ fontSize: '11px', fontWeight: active ? 700 : 500, color: active ? 'var(--primary)' : 'var(--text-secondary)', whiteSpace: 'nowrap' }}>
              {s}
            </span>
          </div>
          {i < steps.length - 1 && (
            <div style={{ flex: 1, height: '2px', background: done ? 'var(--primary)' : 'var(--border)', margin: '0 8px', marginBottom: '22px', transition: 'background 0.3s' }} />
          )}
        </React.Fragment>
      );
    })}
  </div>
);

// ─── Reusable Field Components ───────────────────────────────────────────────
const Field = ({ label, required, children, half }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', gridColumn: half ? 'span 1' : 'auto' }}>
    <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
      {label}{required && <span style={{ color: '#ef4444', marginLeft: '3px' }}>*</span>}
    </label>
    {children}
  </div>
);

const inputStyle = {
  width: '100%', padding: '10px 12px', borderRadius: '8px',
  border: '1.5px solid var(--border)', background: 'var(--bg)',
  color: 'var(--text)', fontSize: '13px', outline: 'none',
  transition: 'border-color 0.2s', fontFamily: 'inherit', boxSizing: 'border-box',
};

const selectStyle = { ...inputStyle, appearance: 'none', cursor: 'pointer' };

const SectionCard = ({ title, icon: Icon, children }) => (
  <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '12px', overflow: 'hidden', marginBottom: '20px' }}>
    <div style={{ padding: '12px 18px', background: 'var(--bg)', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: '8px' }}>
      {Icon && <Icon size={15} style={{ color: 'var(--primary)' }} />}
      <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text)' }}>{title}</span>
    </div>
    <div style={{ padding: '20px 18px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
      {children}
    </div>
  </div>
);

// ─── STEPS ───────────────────────────────────────────────────────────────────
const STEPS = ['Personal Info', 'Contact Details', 'Medical History', 'Review'];

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'Unknown'];

const initialForm = {
  // Step 1 - Personal
  patientType: 'New',
  firstName: '', lastName: '', dob: '', age: '',
  gender: '', bloodGroup: '', religion: '', nationality: 'Indian',
  aadhaar: '', photo: null,
  // Step 2 - Contact
  phone: '', altPhone: '', email: '',
  address: '', city: '', state: '', pincode: '',
  guardianName: '', guardianRelation: '', guardianPhone: '',
  // Step 3 - Medical
  chiefComplaint: '', knownAllergies: '', chronicConditions: '',
  currentMedications: '', surgicalHistory: '', familyHistory: '',
  smokingStatus: 'No', alcoholStatus: 'No', height: '', weight: '',
};

export const AddPatientPage = () => {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState(initialForm);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const photoRef = useRef();

  const set = (k, v) => setForm((p) => ({ ...p, [k]: v }));
  const e = (k) => (ev) => set(k, ev.target.value);

  const handlePhotoChange = (ev) => {
    const f = ev.target.files[0];
    if (!f) return;
    setForm((p) => ({ ...p, photo: f }));
    const reader = new FileReader();
    reader.onload = (r) => setPhotoPreview(r.target.result);
    reader.readAsDataURL(f);
  };

  const handleSubmit = (ev) => {
    ev.preventDefault();
    // TODO: API call
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '80px 20px', textAlign: 'center' }}>
        <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: '#dcfce7', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '20px' }}>
          <CheckCircle size={40} style={{ color: '#16a34a' }} />
        </div>
        <h2 style={{ fontSize: '24px', fontWeight: 700, marginBottom: '8px' }}>Patient Registered!</h2>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '28px' }}>
          {form.firstName} {form.lastName} has been successfully added to the patient registry.
        </p>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button onClick={() => { setForm(initialForm); setStep(0); setSubmitted(false); setPhotoPreview(null); }}
            style={{ padding: '10px 24px', background: 'var(--primary)', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 600, cursor: 'pointer', fontSize: '14px' }}>
            Add Another Patient
          </button>
          <button onClick={() => window.history.back()}
            style={{ padding: '10px 24px', background: 'var(--bg)', color: 'var(--text)', border: '1px solid var(--border)', borderRadius: '8px', fontWeight: 600, cursor: 'pointer', fontSize: '14px' }}>
            Back to List
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '860px', margin: '0 auto', padding: '8px' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '28px' }}>
        <div style={{ width: '42px', height: '42px', borderRadius: '10px', background: 'var(--primary-glow)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <UserPlus size={20} style={{ color: 'var(--primary)' }} />
        </div>
        <div>
          <h1 style={{ margin: 0, fontSize: '22px', fontWeight: 700 }}>Register New Patient</h1>
          <p style={{ margin: 0, fontSize: '13px', color: 'var(--text-secondary)' }}>Fill in the patient's complete details below</p>
        </div>
      </div>

      {/* Step Bar */}
      <StepBar current={step} steps={STEPS} />

      <form onSubmit={handleSubmit}>

        {/* ── STEP 0: Personal Info ─────────────────────────────────────── */}
        {step === 0 && (
          <>
            {/* Patient Type + Photo */}
            <div style={{ display: 'flex', gap: '20px', marginBottom: '20px' }}>
              <div style={{ flex: 1 }}>
                <SectionCard title="Basic Info" icon={User}>
                  <Field label="Patient Type" required>
                    <div style={{ display: 'flex', gap: '16px', padding: '10px 0' }}>
                      {['New', 'Old / Follow-up'].map((t) => (
                        <label key={t} style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer', fontSize: '13px', fontWeight: 500 }}>
                          <input type="radio" name="patientType" value={t} checked={form.patientType === t} onChange={e('patientType')}
                            style={{ accentColor: 'var(--primary)', width: '15px', height: '15px' }} />
                          {t}
                        </label>
                      ))}
                    </div>
                  </Field>
                  <Field label="Registration Date" required>
                    <input type="date" style={inputStyle} defaultValue={new Date().toISOString().split('T')[0]} />
                  </Field>
                  <Field label="First Name" required>
                    <input style={inputStyle} placeholder="First name" value={form.firstName} onChange={e('firstName')} required />
                  </Field>
                  <Field label="Last Name" required>
                    <input style={inputStyle} placeholder="Last name" value={form.lastName} onChange={e('lastName')} required />
                  </Field>
                </SectionCard>

                <SectionCard title="Personal Info" icon={Activity}>
                  <Field label="Gender" required>
                    <div style={{ display: 'flex', gap: '16px', padding: '10px 0' }}>
                      {['Male', 'Female', 'Other'].map((g) => (
                        <label key={g} style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer', fontSize: '13px', fontWeight: 500 }}>
                          <input type="radio" name="gender" value={g} checked={form.gender === g} onChange={e('gender')}
                            style={{ accentColor: 'var(--primary)', width: '15px', height: '15px' }} />
                          {g}
                        </label>
                      ))}
                    </div>
                  </Field>
                  <Field label="Date of Birth" required>
                    <input type="date" style={inputStyle} value={form.dob} onChange={e('dob')} required />
                  </Field>
                  <Field label="Age (years)">
                    <input style={inputStyle} placeholder="Auto-calculated or manual" value={form.age} onChange={e('age')} />
                  </Field>
                  <Field label="Blood Group">
                    <select style={selectStyle} value={form.bloodGroup} onChange={e('bloodGroup')}>
                      <option value="">Select...</option>
                      {BLOOD_GROUPS.map((b) => <option key={b}>{b}</option>)}
                    </select>
                  </Field>
                  <Field label="Nationality">
                    <input style={inputStyle} value={form.nationality} onChange={e('nationality')} />
                  </Field>
                  <Field label="Religion">
                    <select style={selectStyle} value={form.religion} onChange={e('religion')}>
                      <option value="">Select...</option>
                      {['Islam', 'Hinduism', 'Christianity', 'Sikhism', 'Buddhism', 'Jainism', 'Other'].map((r) => <option key={r}>{r}</option>)}
                    </select>
                  </Field>
                  <Field label="Aadhaar Number">
                    <input style={inputStyle} placeholder="XXXX XXXX XXXX" value={form.aadhaar} onChange={e('aadhaar')} maxLength={14} />
                  </Field>
                </SectionCard>
              </div>

              {/* Photo Upload */}
              <div style={{ width: '160px', flexShrink: 0 }}>
                <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '8px' }}>Patient Photo</div>
                <div
                  onClick={() => photoRef.current?.click()}
                  style={{
                    width: '150px', height: '170px', borderRadius: '12px',
                    border: '2px dashed var(--border)', background: 'var(--bg)',
                    display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                    cursor: 'pointer', overflow: 'hidden', gap: '8px', transition: 'border-color 0.2s',
                  }}
                >
                  {photoPreview ? (
                    <img src={photoPreview} alt="patient" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : (
                    <>
                      <Camera size={28} style={{ color: 'var(--text-secondary)' }} />
                      <span style={{ fontSize: '11px', color: 'var(--text-secondary)', textAlign: 'center', padding: '0 8px' }}>Click to upload photo</span>
                    </>
                  )}
                </div>
                <input ref={photoRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handlePhotoChange} />
              </div>
            </div>
          </>
        )}

        {/* ── STEP 1: Contact Details ───────────────────────────────────── */}
        {step === 1 && (
          <>
            <SectionCard title="Contact Information" icon={Phone}>
              <Field label="Mobile Number" required>
                <input style={inputStyle} type="tel" placeholder="+91 XXXXX XXXXX" value={form.phone} onChange={e('phone')} required />
              </Field>
              <Field label="Alternate Phone">
                <input style={inputStyle} type="tel" placeholder="Optional" value={form.altPhone} onChange={e('altPhone')} />
              </Field>
              <Field label="Email Address">
                <input style={inputStyle} type="email" placeholder="patient@email.com" value={form.email} onChange={e('email')} />
              </Field>
            </SectionCard>

            <SectionCard title="Address" icon={Home}>
              <div style={{ gridColumn: 'span 2' }}>
                <Field label="Street Address" required>
                  <input style={inputStyle} placeholder="House No., Street, Area" value={form.address} onChange={e('address')} required />
                </Field>
              </div>
              <Field label="City / Town" required>
                <input style={inputStyle} placeholder="City" value={form.city} onChange={e('city')} required />
              </Field>
              <Field label="State" required>
                <input style={inputStyle} placeholder="State" value={form.state} onChange={e('state')} required />
              </Field>
              <Field label="PIN Code">
                <input style={inputStyle} placeholder="XXXXXX" value={form.pincode} onChange={e('pincode')} maxLength={6} />
              </Field>
            </SectionCard>

            <SectionCard title="Emergency Contact / Guardian" icon={Heart}>
              <Field label="Guardian / Relative Name" required>
                <input style={inputStyle} placeholder="Full name" value={form.guardianName} onChange={e('guardianName')} required />
              </Field>
              <Field label="Relation">
                <select style={selectStyle} value={form.guardianRelation} onChange={e('guardianRelation')}>
                  <option value="">Select...</option>
                  {['Father', 'Mother', 'Spouse', 'Sibling', 'Son', 'Daughter', 'Friend', 'Other'].map((r) => <option key={r}>{r}</option>)}
                </select>
              </Field>
              <Field label="Guardian Phone" required>
                <input style={inputStyle} type="tel" placeholder="+91 XXXXX XXXXX" value={form.guardianPhone} onChange={e('guardianPhone')} required />
              </Field>
            </SectionCard>
          </>
        )}

        {/* ── STEP 2: Medical History ───────────────────────────────────── */}
        {step === 2 && (
          <>
            <SectionCard title="Chief Complaint & Symptoms" icon={FileText}>
              <div style={{ gridColumn: 'span 2' }}>
                <Field label="Chief Complaint" required>
                  <textarea style={{ ...inputStyle, height: '80px', resize: 'vertical' }}
                    placeholder="Describe the main reason for visit..."
                    value={form.chiefComplaint} onChange={e('chiefComplaint')} required />
                </Field>
              </div>
              <Field label="Known Allergies">
                <input style={inputStyle} placeholder="e.g. Penicillin, Dust, Pollen" value={form.knownAllergies} onChange={e('knownAllergies')} />
              </Field>
              <Field label="Chronic Conditions">
                <input style={inputStyle} placeholder="e.g. Diabetes, Hypertension" value={form.chronicConditions} onChange={e('chronicConditions')} />
              </Field>
              <Field label="Current Medications">
                <input style={inputStyle} placeholder="List of current medicines" value={form.currentMedications} onChange={e('currentMedications')} />
              </Field>
              <Field label="Past Surgical History">
                <input style={inputStyle} placeholder="Any past surgeries" value={form.surgicalHistory} onChange={e('surgicalHistory')} />
              </Field>
              <Field label="Family History">
                <input style={inputStyle} placeholder="Hereditary conditions if any" value={form.familyHistory} onChange={e('familyHistory')} />
              </Field>
            </SectionCard>

            <SectionCard title="Lifestyle & Vitals" icon={Activity}>
              <Field label="Smoking / Tobacco">
                <select style={selectStyle} value={form.smokingStatus} onChange={e('smokingStatus')}>
                  {['No', 'Yes - Occasional', 'Yes - Regular', 'Ex-Smoker'].map((o) => <option key={o}>{o}</option>)}
                </select>
              </Field>
              <Field label="Alcohol">
                <select style={selectStyle} value={form.alcoholStatus} onChange={e('alcoholStatus')}>
                  {['No', 'Occasional', 'Regular'].map((o) => <option key={o}>{o}</option>)}
                </select>
              </Field>
              <Field label="Height (cm)">
                <input style={inputStyle} type="number" placeholder="e.g. 170" value={form.height} onChange={e('height')} />
              </Field>
              <Field label="Weight (kg)">
                <input style={inputStyle} type="number" placeholder="e.g. 65" value={form.weight} onChange={e('weight')} />
              </Field>
            </SectionCard>
          </>
        )}

        {/* ── STEP 3: Review ─────────────────────────────────────────────── */}
        {step === 3 && (
          <>
            <div className="glass-card" style={{ padding: '24px', marginBottom: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '24px' }}>
                <div style={{ width: '64px', height: '72px', borderRadius: '10px', overflow: 'hidden', border: '2px solid var(--border)', background: 'var(--bg)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  {photoPreview ? <img src={photoPreview} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <User size={28} style={{ color: 'var(--text-secondary)' }} />}
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: '20px', fontWeight: 700 }}>{form.firstName || '—'} {form.lastName}</h3>
                  <p style={{ margin: '4px 0 0', color: 'var(--text-secondary)', fontSize: '13px' }}>{form.gender} · {form.bloodGroup || 'Blood group not set'} · {form.dob || 'DOB not set'}</p>
                </div>
              </div>

              {[
                { label: 'Mobile', value: form.phone },
                { label: 'Email', value: form.email || '—' },
                { label: 'Address', value: [form.address, form.city, form.state, form.pincode].filter(Boolean).join(', ') || '—' },
                { label: 'Guardian', value: form.guardianName ? `${form.guardianName} (${form.guardianRelation}) · ${form.guardianPhone}` : '—' },
                { label: 'Chief Complaint', value: form.chiefComplaint || '—' },
                { label: 'Known Allergies', value: form.knownAllergies || 'None' },
                { label: 'Chronic Conditions', value: form.chronicConditions || 'None' },
              ].map(({ label, value }) => (
                <div key={label} style={{ display: 'flex', padding: '10px 0', borderBottom: '1px solid var(--border)', gap: '16px' }}>
                  <span style={{ width: '150px', flexShrink: 0, fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase' }}>{label}</span>
                  <span style={{ fontSize: '13px', color: 'var(--text)' }}>{value}</span>
                </div>
              ))}
            </div>
          </>
        )}

        {/* ── Navigation Buttons ────────────────────────────────────────── */}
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
            <button type="submit"
              style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '10px 26px', background: '#16a34a', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 600, cursor: 'pointer', fontSize: '14px' }}>
              <Save size={16} /> Register Patient
            </button>
          )}
        </div>
      </form>
    </div>
  );
};

export default AddPatientPage;
