import React from 'react';
import { useGetPaymentsQuery } from '../../../services/billingApi';
import { DollarSign, CreditCard, Smartphone, Banknote } from 'lucide-react';

export const BillingPaymentsPage = () => {
  const { data: response, isLoading } = useGetPaymentsQuery();
  const payments = response?.data || [];

  const getMethodIcon = (method) => {
    switch (method) {
      case 'CASH': return <Banknote size={16} />;
      case 'CARD': return <CreditCard size={16} />;
      case 'UPI': return <Smartphone size={16} />;
      default: return <DollarSign size={16} />;
    }
  };

  const todayStr = new Date().toLocaleDateString();
  const todaysPayments = payments.filter(p => new Date(p.payment_date).toLocaleDateString() === todayStr);
  const todaysTotal = todaysPayments.reduce((sum, p) => sum + parseFloat(p.amount), 0);

  const getMethodTotal = (method) => {
    return payments.filter(p => p.payment_method === method).reduce((sum, p) => sum + parseFloat(p.amount), 0);
  };

  return (
    <div style={{ padding: '24px', maxWidth: '1100px', margin: '0 auto' }}>
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '24px', fontWeight: 800, color: 'var(--text)', margin: '0 0 4px' }}>Payments Ledger</h1>
        <p style={{ color: 'var(--text-secondary)', margin: 0, fontSize: '14px' }}>Track all payments received by the clinic</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '24px' }}>
        <div className="glass-card" style={{ padding: '20px' }}>
          <p style={{ margin: '0 0 8px', fontSize: '13px', color: 'var(--text-secondary)', fontWeight: 600 }}>Today's Collection</p>
          <h2 style={{ margin: 0, fontSize: '28px', color: '#10b981' }}>₹{todaysTotal.toFixed(2)}</h2>
        </div>
        <div className="glass-card" style={{ padding: '20px' }}>
          <p style={{ margin: '0 0 8px', fontSize: '13px', color: 'var(--text-secondary)', fontWeight: 600 }}>Total Cash</p>
          <h2 style={{ margin: 0, fontSize: '24px', color: 'var(--text)' }}>₹{getMethodTotal('CASH').toFixed(2)}</h2>
        </div>
        <div className="glass-card" style={{ padding: '20px' }}>
          <p style={{ margin: '0 0 8px', fontSize: '13px', color: 'var(--text-secondary)', fontWeight: 600 }}>Total UPI</p>
          <h2 style={{ margin: 0, fontSize: '24px', color: 'var(--text)' }}>₹{getMethodTotal('UPI').toFixed(2)}</h2>
        </div>
        <div className="glass-card" style={{ padding: '20px' }}>
          <p style={{ margin: '0 0 8px', fontSize: '13px', color: 'var(--text-secondary)', fontWeight: 600 }}>Total Card</p>
          <h2 style={{ margin: 0, fontSize: '24px', color: 'var(--text)' }}>₹{getMethodTotal('CARD').toFixed(2)}</h2>
        </div>
      </div>

      <div className="glass-card" style={{ overflow: 'hidden' }}>
        {isLoading ? (
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)' }}>Loading payments...</div>
        ) : payments.length === 0 ? (
          <div style={{ padding: '60px 20px', textAlign: 'center' }}>
            <DollarSign size={48} style={{ color: 'var(--border)', margin: '0 auto 16px' }} />
            <h3 style={{ margin: '0 0 8px', color: 'var(--text)' }}>No payments recorded</h3>
            <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '14px' }}>Payments collected will appear here.</p>
          </div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: 'var(--bg)', borderBottom: '1px solid var(--border)' }}>
                <th style={{ padding: '16px', textAlign: 'left', fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)' }}>DATE & TIME</th>
                <th style={{ padding: '16px', textAlign: 'left', fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)' }}>PATIENT</th>
                <th style={{ padding: '16px', textAlign: 'left', fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)' }}>INVOICE REF</th>
                <th style={{ padding: '16px', textAlign: 'left', fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)' }}>METHOD</th>
                <th style={{ padding: '16px', textAlign: 'left', fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)' }}>REFERENCE NO</th>
                <th style={{ padding: '16px', textAlign: 'right', fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)' }}>AMOUNT</th>
              </tr>
            </thead>
            <tbody>
              {payments.map(payment => (
                <tr key={payment.id} style={{ borderBottom: '1px solid var(--border)' }}>
                  <td style={{ padding: '16px', fontSize: '13px', color: 'var(--text-secondary)' }}>
                    {new Date(payment.payment_date).toLocaleString()}
                  </td>
                  <td style={{ padding: '16px', fontSize: '14px', fontWeight: 600 }}>
                    {payment.patient?.first_name} {payment.patient?.last_name}
                  </td>
                  <td style={{ padding: '16px', fontSize: '14px', fontWeight: 600, color: 'var(--primary)' }}>
                    {payment.invoice?.invoice_number}
                  </td>
                  <td style={{ padding: '16px' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontWeight: 600, color: 'var(--text)' }}>
                      {getMethodIcon(payment.payment_method)}
                      {payment.payment_method}
                    </span>
                  </td>
                  <td style={{ padding: '16px', fontSize: '13px', color: 'var(--text-secondary)' }}>
                    {payment.reference_no || '-'}
                  </td>
                  <td style={{ padding: '16px', textAlign: 'right', fontSize: '14px', fontWeight: 700, color: '#16a34a' }}>
                    +₹{parseFloat(payment.amount).toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default BillingPaymentsPage;
