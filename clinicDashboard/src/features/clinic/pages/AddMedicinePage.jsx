import React, { useState } from 'react';
import {
  Pill, Package, Building2, Calendar, Hash,
  DollarSign, Layers, AlertCircle, CheckCircle, Save, ArrowLeft
} from 'lucide-react';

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
      <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text)' }}>{title}</span>
    </div>
    <div style={{ padding: '20px 18px', display: 'grid', gridTemplateColumns: `repeat(${cols}, 1fr)`, gap: '16px' }}>
      {children}
    </div>
  </div>
);

const CATEGORIES = ['Tablet', 'Capsule', 'Syrup', 'Injection', 'Ointment', 'Drops', 'Inhaler', 'Powder', 'Cream', 'Gel', 'Suppository', 'Other'];
const UNITS = ['Tablet(s)', 'Capsule(s)', 'mL', 'mg', 'g', 'IU', 'Bottle', 'Vial', 'Pcs', 'Strip'];
const SCHEDULE = ['OTC', 'Schedule H', 'Schedule H1', 'Schedule X', 'Schedule G', 'Narcotic'];

const initialForm = {
  medicineName: '', genericName: '', category: '', company: '',
  batchNo: '', hsnCode: '', schedule: 'OTC',
  manufactureDate: '', expiryDate: '',
  unit: 'Tablet(s)', packSize: '', stockQuantity: '',
  reorderLevel: '', rackLocation: '',
  purchasePrice: '', mrp: '', salePrice: '', gst: '12',
  description: '', sideEffects: '',
};

export const AddMedicinePage = () => {
  const [form, setForm] = useState(initialForm);
  const [submitted, setSubmitted] = useState(false);

  const set = (k) => (ev) => setForm((p) => ({ ...p, [k]: ev.target.value }));

  const handleSubmit = (ev) => {
    ev.preventDefault();
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '80px 20px', textAlign: 'center' }}>
        <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: '#dcfce7', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '20px' }}>
          <CheckCircle size={40} style={{ color: '#16a34a' }} />
        </div>
        <h2 style={{ fontSize: '24px', fontWeight: 700, marginBottom: '8px' }}>Medicine Added!</h2>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '28px' }}>
          <strong>{form.medicineName}</strong> has been added to the pharmacy inventory.
        </p>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button onClick={() => { setForm(initialForm); setSubmitted(false); }}
            style={{ padding: '10px 24px', background: 'var(--primary)', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 600, cursor: 'pointer', fontSize: '14px' }}>
            Add Another Medicine
          </button>
          <button onClick={() => window.history.back()}
            style={{ padding: '10px 24px', background: 'var(--bg)', color: 'var(--text)', border: '1px solid var(--border)', borderRadius: '8px', fontWeight: 600, cursor: 'pointer', fontSize: '14px' }}>
            View Stock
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
          <Pill size={20} style={{ color: 'var(--primary)' }} />
        </div>
        <div>
          <h1 style={{ margin: 0, fontSize: '22px', fontWeight: 700 }}>Add Medicine to Stock</h1>
          <p style={{ margin: 0, fontSize: '13px', color: 'var(--text-secondary)' }}>Add a new medicine entry to the pharmacy inventory</p>
        </div>
      </div>

      <form onSubmit={handleSubmit}>

        {/* Medicine Identity */}
        <SectionCard title="Medicine Details" icon={Pill} cols={2}>
          <Field label="Medicine / Brand Name" required>
            <input style={inputStyle} placeholder="e.g. Crocin 500mg" value={form.medicineName} onChange={set('medicineName')} required />
          </Field>
          <Field label="Generic / Salt Name">
            <input style={inputStyle} placeholder="e.g. Paracetamol" value={form.genericName} onChange={set('genericName')} />
          </Field>
          <Field label="Category / Form" required>
            <select style={selectStyle} value={form.category} onChange={set('category')} required>
              <option value="">Select category...</option>
              {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </Field>
          <Field label="Manufacturer / Company" required>
            <input style={inputStyle} placeholder="e.g. GSK, Sun Pharma" value={form.company} onChange={set('company')} required />
          </Field>
          <Field label="Schedule / Type">
            <select style={selectStyle} value={form.schedule} onChange={set('schedule')}>
              {SCHEDULE.map((s) => <option key={s}>{s}</option>)}
            </select>
          </Field>
          <Field label="HSN Code">
            <input style={inputStyle} placeholder="e.g. 30049099" value={form.hsnCode} onChange={set('hsnCode')} />
          </Field>
          <Field label="Description / Usage" span2>
            <textarea style={{ ...inputStyle, height: '70px', resize: 'vertical' }}
              placeholder="Brief usage instructions or notes..."
              value={form.description} onChange={set('description')} />
          </Field>
          <Field label="Side Effects" span2>
            <input style={inputStyle} placeholder="e.g. Nausea, Dizziness (optional)" value={form.sideEffects} onChange={set('sideEffects')} />
          </Field>
        </SectionCard>

        {/* Batch & Dates */}
        <SectionCard title="Batch & Expiry" icon={Calendar} cols={3}>
          <Field label="Batch Number" required>
            <input style={inputStyle} placeholder="e.g. BT2024001" value={form.batchNo} onChange={set('batchNo')} required />
          </Field>
          <Field label="Manufacture Date">
            <input style={inputStyle} type="date" value={form.manufactureDate} onChange={set('manufactureDate')} />
          </Field>
          <Field label="Expiry Date" required>
            <input style={inputStyle} type="date" value={form.expiryDate} onChange={set('expiryDate')} required />
          </Field>
        </SectionCard>

        {/* Stock */}
        <SectionCard title="Stock & Storage" icon={Package} cols={3}>
          <Field label="Unit Type" required>
            <select style={selectStyle} value={form.unit} onChange={set('unit')}>
              {UNITS.map((u) => <option key={u}>{u}</option>)}
            </select>
          </Field>
          <Field label="Pack / Strip Size">
            <input style={inputStyle} type="number" placeholder="e.g. 10 (tabs/strip)" value={form.packSize} onChange={set('packSize')} />
          </Field>
          <Field label="Opening Stock Qty" required>
            <input style={inputStyle} type="number" placeholder="Total units in stock" value={form.stockQuantity} onChange={set('stockQuantity')} required />
          </Field>
          <Field label="Reorder Level">
            <input style={inputStyle} type="number" placeholder="Alert when stock falls below" value={form.reorderLevel} onChange={set('reorderLevel')} />
          </Field>
          <Field label="Rack / Storage Location">
            <input style={inputStyle} placeholder="e.g. Rack A3, Shelf 2" value={form.rackLocation} onChange={set('rackLocation')} />
          </Field>
        </SectionCard>

        {/* Pricing */}
        <SectionCard title="Pricing" icon={DollarSign} cols={4}>
          <Field label="Purchase Price (₹)" required>
            <input style={inputStyle} type="number" step="0.01" placeholder="0.00" value={form.purchasePrice} onChange={set('purchasePrice')} required />
          </Field>
          <Field label="MRP (₹)" required>
            <input style={inputStyle} type="number" step="0.01" placeholder="0.00" value={form.mrp} onChange={set('mrp')} required />
          </Field>
          <Field label="Sale Price (₹)">
            <input style={inputStyle} type="number" step="0.01" placeholder="0.00" value={form.salePrice} onChange={set('salePrice')} />
          </Field>
          <Field label="GST %">
            <select style={selectStyle} value={form.gst} onChange={set('gst')}>
              {['0', '5', '12', '18', '28'].map((g) => <option key={g} value={g}>{g}%</option>)}
            </select>
          </Field>
        </SectionCard>

        {/* Expiry Warning */}
        {form.expiryDate && new Date(form.expiryDate) < new Date(Date.now() + 90 * 24 * 60 * 60 * 1000) && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '12px 16px', background: '#fef9c3', border: '1px solid #fde047', borderRadius: '10px', marginBottom: '20px' }}>
            <AlertCircle size={16} style={{ color: '#ca8a04', flexShrink: 0 }} />
            <span style={{ fontSize: '13px', color: '#713f12', fontWeight: 500 }}>
              This medicine expires within 90 days. An expiry alert will be triggered automatically.
            </span>
          </div>
        )}

        {/* Submit */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', paddingTop: '20px', borderTop: '1px solid var(--border)' }}>
          <button type="button" onClick={() => window.history.back()}
            style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '10px 20px', background: 'var(--bg)', color: 'var(--text)', border: '1px solid var(--border)', borderRadius: '8px', fontWeight: 600, cursor: 'pointer', fontSize: '14px' }}>
            <ArrowLeft size={15} /> Cancel
          </button>
          <button type="submit"
            style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '10px 28px', background: 'var(--primary)', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 600, cursor: 'pointer', fontSize: '14px' }}>
            <Save size={15} /> Add to Stock
          </button>
        </div>
      </form>
    </div>
  );
};

export default AddMedicinePage;
