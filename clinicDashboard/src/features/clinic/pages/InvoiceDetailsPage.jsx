import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Printer, ArrowLeft, Plus, DollarSign } from 'lucide-react';
import {
  useGetInvoiceByIdQuery,
  useAddInvoiceItemMutation,
  useRemoveInvoiceItemMutation,
  useAddPaymentMutation
} from '../../../services/billingApi';

export const InvoiceDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: response, isLoading } = useGetInvoiceByIdQuery(id);
  const [addItem, { isLoading: isAddingItem }] = useAddInvoiceItemMutation();
  const [removeItem] = useRemoveInvoiceItemMutation();
  const [addPayment, { isLoading: isAddingPayment }] = useAddPaymentMutation();

  const invoice = response?.data;
  const clinic = useSelector((state) => state.auth.clinic);

  // New Item State
  const [newItemType, setNewItemType] = useState('OTHER');
  const [newItemName, setNewItemName] = useState('');
  const [newItemQty, setNewItemQty] = useState(1);
  const [newItemPrice, setNewItemPrice] = useState('');

  // New Payment State
  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('CASH');
  const [paymentRef, setPaymentRef] = useState('');

  if (isLoading) return <div style={{ padding: '40px', textAlign: 'center' }}>Loading invoice details...</div>;
  if (!invoice) return <div style={{ padding: '40px', textAlign: 'center' }}>Invoice not found</div>;

  const handleAddItem = async (e) => {
    e.preventDefault();
    if (!newItemName || !newItemPrice) return alert('Name and price required');
    try {
      await addItem({
        invoiceId: invoice.id,
        data: {
          item_type: newItemType,
          item_name: newItemName,
          quantity: newItemQty,
          unit_price: newItemPrice
        }
      }).unwrap();
      setNewItemName('');
      setNewItemPrice('');
      setNewItemQty(1);
    } catch (err) {
      alert(err?.data?.message || 'Failed to add item');
    }
  };

  const handleRemoveItem = async (itemId) => {
    if (!window.confirm('Remove this item?')) return;
    try {
      await removeItem({ invoiceId: invoice.id, itemId }).unwrap();
    } catch (err) {
      alert(err?.data?.message || 'Failed to remove item');
    }
  };

  const handleAddPayment = async (e) => {
    e.preventDefault();
    if (!paymentAmount) return alert('Amount required');
    const balance = parseFloat(invoice.balance_amount);
    if (parseFloat(paymentAmount) > balance) {
      return alert('Payment cannot exceed balance due');
    }
    try {
      await addPayment({
        invoiceId: invoice.id,
        data: {
          amount: paymentAmount,
          payment_method: paymentMethod,
          reference_no: paymentRef
        }
      }).unwrap();
      setPaymentAmount('');
      setPaymentRef('');
    } catch (err) {
      alert(err?.data?.message || 'Failed to record payment');
    }
  };

  const balanceDue = parseFloat(invoice.balance_amount || 0);
  const isPaid = invoice.status === 'PAID';

  return (
    <div style={{ padding: '24px', maxWidth: '900px', margin: '0 auto' }} className="invoice-container">
      {/* Non-printable header */}
      <div className="no-print" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <button onClick={() => navigate('/app/billing/invoices')} style={{ background: 'transparent', border: 'none', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontWeight: 600 }}>
          <ArrowLeft size={16} /> Back to Invoices
        </button>
        <div style={{ display: 'flex', gap: '12px' }}>
          <span style={{ padding: '6px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: 700, background: isPaid ? '#dcfce7' : '#e0e7ff', color: isPaid ? '#16a34a' : '#4338ca' }}>
            STATUS: {invoice.status}
          </span>
          <button onClick={() => window.print()} style={{ background: 'var(--primary)', color: '#fff', border: 'none', borderRadius: '8px', padding: '8px 16px', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontWeight: 600 }}>
            <Printer size={16} /> Print Invoice
          </button>
        </div>
      </div>

      {/* Printable Invoice Paper */}
      <div className="glass-card invoice-paper" style={{ padding: '40px', background: '#fff', color: '#000', borderRadius: '12px' }}>

        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '2px solid #f1f5f9', paddingBottom: '24px', marginBottom: '24px' }}>
          <div>
            <h1 style={{ margin: '0 0 8px', fontSize: '28px', fontWeight: 800, color: 'var(--primary)' }}>INVOICE</h1>
            <p style={{ margin: '0 0 4px', fontSize: '14px', fontWeight: 600 }}>Invoice #: {invoice.invoice_number}</p>
            <p style={{ margin: 0, fontSize: '13px', color: '#64748b' }}>Date: {new Date(invoice.created_at || invoice.createdAt).toLocaleString()}</p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <h2 style={{ margin: '0 0 4px', fontSize: '18px', fontWeight: 700 }}>{clinic?.name || 'ClinicFlow Center'}</h2>
            <p style={{ margin: 0, fontSize: '13px', color: '#64748b' }}>{clinic?.address || '123 Health Avenue, Medical District'}</p>
            <p style={{ margin: 0, fontSize: '13px', color: '#64748b' }}>Phone: {clinic?.phone || '+1 234 567 890'}</p>
            {invoice.visit?.doctor?.name && (
              <p style={{ margin: '8px 0 0', fontSize: '14px', color: 'var(--text)', fontWeight: 700 }}>Doctor: Dr. {invoice.visit.doctor.name}</p>
            )}
          </div>
        </div>

        {/* Bill To */}
        <div style={{ marginBottom: '32px' }}>
          <p style={{ margin: '0 0 8px', fontSize: '12px', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase' }}>Bill To</p>
          <h3 style={{ margin: '0 0 4px', fontSize: '16px', fontWeight: 700 }}>{invoice.patient?.name}</h3>
          <p style={{ margin: 0, fontSize: '13px', color: '#475569' }}>Patient ID: {invoice.patient?.patient_code || invoice.patient?.id}</p>
          <p style={{ margin: 0, fontSize: '13px', color: '#475569' }}>Phone: {invoice.patient?.phone}</p>
        </div>

        {/* Items Table */}
        <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '24px' }}>
          <thead>
            <tr style={{ background: '#f8fafc' }}>
              <th style={{ padding: '12px', textAlign: 'left', fontSize: '12px', fontWeight: 700, color: '#475569', borderBottom: '1px solid #e2e8f0' }}>DESCRIPTION</th>
              <th style={{ padding: '12px', textAlign: 'center', fontSize: '12px', fontWeight: 700, color: '#475569', borderBottom: '1px solid #e2e8f0' }}>TYPE</th>
              <th style={{ padding: '12px', textAlign: 'center', fontSize: '12px', fontWeight: 700, color: '#475569', borderBottom: '1px solid #e2e8f0' }}>QTY</th>
              <th style={{ padding: '12px', textAlign: 'right', fontSize: '12px', fontWeight: 700, color: '#475569', borderBottom: '1px solid #e2e8f0' }}>PRICE</th>
              <th style={{ padding: '12px', textAlign: 'right', fontSize: '12px', fontWeight: 700, color: '#475569', borderBottom: '1px solid #e2e8f0' }}>AMOUNT</th>
              {!isPaid && <th className="no-print" style={{ padding: '12px', textAlign: 'center', borderBottom: '1px solid #e2e8f0' }}></th>}
            </tr>
          </thead>
          <tbody>
            {invoice.items?.map(item => (
              <tr key={item.id}>
                <td style={{ padding: '12px', fontSize: '14px', fontWeight: 500, borderBottom: '1px solid #f1f5f9' }}>{item.item_name}</td>
                <td style={{ padding: '12px', textAlign: 'center', fontSize: '12px', color: '#64748b', borderBottom: '1px solid #f1f5f9' }}>{item.item_type}</td>
                <td style={{ padding: '12px', textAlign: 'center', fontSize: '14px', borderBottom: '1px solid #f1f5f9' }}>{item.quantity}</td>
                <td style={{ padding: '12px', textAlign: 'right', fontSize: '14px', borderBottom: '1px solid #f1f5f9' }}>₹{parseFloat(item.unit_price).toFixed(2)}</td>
                <td style={{ padding: '12px', textAlign: 'right', fontSize: '14px', fontWeight: 600, borderBottom: '1px solid #f1f5f9' }}>₹{parseFloat(item.total).toFixed(2)}</td>
                {!isPaid && (
                  <td className="no-print" style={{ padding: '12px', textAlign: 'center', borderBottom: '1px solid #f1f5f9' }}>
                    <button onClick={() => handleRemoveItem(item.id)} style={{ background: 'transparent', border: 'none', color: '#ef4444', cursor: 'pointer', fontSize: '12px', fontWeight: 600 }}>Remove</button>
                  </td>
                )}
              </tr>
            ))}
            {!isPaid && (
              <tr className="no-print" style={{ background: '#f8fafc' }}>
                <td style={{ padding: '8px' }}>
                  <input type="text" placeholder="Item Name" value={newItemName} onChange={e => setNewItemName(e.target.value)} style={{ width: '100%', padding: '6px 8px', borderRadius: '4px', border: '1px solid #cbd5e1', fontSize: '13px' }} />
                </td>
                <td style={{ padding: '8px' }}>
                  <select value={newItemType} onChange={e => setNewItemType(e.target.value)} style={{ width: '100%', padding: '6px 8px', borderRadius: '4px', border: '1px solid #cbd5e1', fontSize: '13px' }}>
                    <option value="CONSULTATION">Consultation</option>
                    <option value="MEDICINE">Medicine</option>
                    <option value="LAB_TEST">Lab Test</option>
                    <option value="PROCEDURE">Procedure</option>
                    <option value="OTHER">Other</option>
                  </select>
                </td>
                <td style={{ padding: '8px' }}>
                  <input type="number" min="1" value={newItemQty} onChange={e => setNewItemQty(e.target.value)} style={{ width: '100%', padding: '6px 8px', borderRadius: '4px', border: '1px solid #cbd5e1', fontSize: '13px', textAlign: 'center' }} />
                </td>
                <td style={{ padding: '8px' }}>
                  <input type="number" step="0.01" placeholder="Price" value={newItemPrice} onChange={e => setNewItemPrice(e.target.value)} style={{ width: '100%', padding: '6px 8px', borderRadius: '4px', border: '1px solid #cbd5e1', fontSize: '13px', textAlign: 'right' }} />
                </td>
                <td style={{ padding: '8px', textAlign: 'right', fontWeight: 600, fontSize: '14px' }}>
                  ₹{(newItemQty * (parseFloat(newItemPrice) || 0)).toFixed(2)}
                </td>
                <td style={{ padding: '8px', textAlign: 'center' }}>
                  <button onClick={handleAddItem} disabled={isAddingItem} style={{ background: 'var(--primary)', color: '#fff', border: 'none', borderRadius: '4px', padding: '6px 10px', fontSize: '12px', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', margin: '0 auto' }}>
                    <Plus size={14} /> Add
                  </button>
                </td>
              </tr>
            )}
          </tbody>
        </table>

        {/* Totals */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '40px' }}>
          <div style={{ width: '300px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '14px' }}>
              <span style={{ color: '#475569' }}>Subtotal:</span>
              <span style={{ fontWeight: 600 }}>₹{parseFloat(invoice.subtotal).toFixed(2)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '14px' }}>
              <span style={{ color: '#475569' }}>Discount:</span>
              <span style={{ fontWeight: 600 }}>- ₹{parseFloat(invoice.discount_amount || 0).toFixed(2)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '12px', borderBottom: '1px solid #e2e8f0', marginBottom: '12px', fontSize: '14px' }}>
              <span style={{ color: '#475569' }}>Tax:</span>
              <span style={{ fontWeight: 600 }}>+ ₹{parseFloat(invoice.tax_amount || 0).toFixed(2)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px', fontSize: '18px' }}>
              <span style={{ fontWeight: 700 }}>Total Amount:</span>
              <span style={{ fontWeight: 800, color: 'var(--primary)' }}>₹{parseFloat(invoice.grand_total || 0).toFixed(2)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px', fontSize: '14px' }}>
              <span style={{ color: '#16a34a', fontWeight: 600 }}>Paid Amount:</span>
              <span style={{ color: '#16a34a', fontWeight: 700 }}>₹{parseFloat(invoice.paid_amount).toFixed(2)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px', background: balanceDue > 0 ? '#fef2f2' : '#f0fdf4', borderRadius: '8px', fontSize: '16px' }}>
              <span style={{ fontWeight: 700, color: balanceDue > 0 ? '#dc2626' : '#16a34a' }}>Balance Due:</span>
              <span style={{ fontWeight: 800, color: balanceDue > 0 ? '#dc2626' : '#16a34a' }}>₹{balanceDue.toFixed(2)}</span>
            </div>
          </div>
        </div>

        {/* Payments Section */}
        <div className="no-print">
          <h3 style={{ margin: '0 0 16px', fontSize: '16px', fontWeight: 700, color: '#1e293b', borderBottom: '1px solid #e2e8f0', paddingBottom: '8px' }}>Payment History</h3>

          {invoice.payments?.length > 0 ? (
            <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '24px' }}>
              <thead>
                <tr>
                  <th style={{ padding: '8px', textAlign: 'left', fontSize: '12px', color: '#64748b' }}>DATE</th>
                  <th style={{ padding: '8px', textAlign: 'left', fontSize: '12px', color: '#64748b' }}>METHOD</th>
                  <th style={{ padding: '8px', textAlign: 'left', fontSize: '12px', color: '#64748b' }}>REFERENCE NO</th>
                  <th style={{ padding: '8px', textAlign: 'right', fontSize: '12px', color: '#64748b' }}>AMOUNT</th>
                </tr>
              </thead>
              <tbody>
                {invoice.payments.map(p => (
                  <tr key={p.id} style={{ borderTop: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '12px 8px', fontSize: '13px' }}>{new Date(p.payment_date).toLocaleString()}</td>
                    <td style={{ padding: '12px 8px', fontSize: '13px', fontWeight: 600 }}>{p.payment_method}</td>
                    <td style={{ padding: '12px 8px', fontSize: '13px', color: '#64748b' }}>{p.reference_no || '-'}</td>
                    <td style={{ padding: '12px 8px', textAlign: 'right', fontSize: '14px', fontWeight: 700, color: '#16a34a' }}>₹{parseFloat(p.amount).toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p style={{ fontSize: '13px', color: '#64748b', marginBottom: '24px' }}>No payments recorded yet.</p>
          )}

          {balanceDue > 0 && (
            <div style={{ background: '#f8fafc', padding: '20px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
              <h4 style={{ margin: '0 0 12px', fontSize: '14px', fontWeight: 600 }}>Collect Payment</h4>
              <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-end' }}>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#64748b', marginBottom: '4px' }}>Amount (₹)</label>
                  <input type="number" step="0.01" max={balanceDue} value={paymentAmount} onChange={e => setPaymentAmount(e.target.value)} style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '14px' }} placeholder={`Max: ₹${balanceDue.toFixed(2)}`} />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#64748b', marginBottom: '4px' }}>Method</label>
                  <select value={paymentMethod} onChange={e => setPaymentMethod(e.target.value)} style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '14px' }}>
                    <option value="CASH">Cash</option>
                    <option value="UPI">UPI</option>
                    <option value="CARD">Card</option>
                    <option value="OTHER">Other</option>
                  </select>
                </div>
                <div style={{ flex: 1.5 }}>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#64748b', marginBottom: '4px' }}>Reference No (Optional)</label>
                  <input type="text" value={paymentRef} onChange={e => setPaymentRef(e.target.value)} style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '14px' }} placeholder="Transaction ID..." />
                </div>
                <button onClick={handleAddPayment} disabled={isAddingPayment} style={{ padding: '10px 20px', background: '#16a34a', color: '#fff', border: 'none', borderRadius: '6px', fontSize: '14px', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', height: '40px' }}>
                  <DollarSign size={16} /> Record Payment
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div style={{ marginTop: '60px', paddingTop: '20px', borderTop: '1px solid #f1f5f9', textAlign: 'center', color: '#94a3b8', fontSize: '13px', fontWeight: 600 }}>
          <p style={{ margin: '0 0 4px' }}>Powered by ClinicFlow</p>
          {/* <p className="no-print" style={{ margin: 0, fontSize: '11px', fontWeight: 400 }}>Printed On: {new Date().toLocaleString()}</p>
          <p className="print-only" style={{ margin: 0, fontSize: '11px', fontWeight: 400, display: 'none' }}>Printed On: {new Date().toLocaleString()}</p> */}
        </div>
      </div>

      {/* Print CSS */}
      <style>{`
        @media print {
          body * { visibility: hidden; }
          .invoice-paper, .invoice-paper * { visibility: visible; }
          .invoice-paper { position: absolute; left: 0; top: 0; width: 100%; padding: 0 !important; }
          .no-print { display: none !important; }
          .print-only { display: block !important; }
        }
      `}</style>
    </div>
  );
};

export default InvoiceDetailsPage;
