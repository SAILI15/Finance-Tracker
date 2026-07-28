import { useState } from 'react';

export default function CreditCardForm({ initialData = {}, onSubmit, submitLabel = 'Save Card' }) {
  const [form, setForm] = useState({
    bankName: initialData.bankName || '',
    cardLast4: initialData.cardLast4 || '',
    creditLimit: initialData.creditLimit ?? '',
    outstandingAmount: initialData.outstandingAmount ?? '',
    statementDate: initialData.statementDate ?? '',
    dueDate: initialData.dueDate ?? '',
    minDue: initialData.minDue ?? '',
  });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      await onSubmit(form);
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      {error && <p className="form-error">{error}</p>}
      <div className="form-group">
        <label>Bank Name</label>
        <input name="bankName" value={form.bankName} onChange={handleChange} placeholder="Bank name" required />
      </div>
      <div className="form-group">
        <label>Last 4 Digits</label>
        <input name="cardLast4" value={form.cardLast4} onChange={handleChange} maxLength={4} pattern="\d{4}" placeholder="1234" required />
      </div>
      <div className="form-group">
        <label>Credit Limit</label>
        <input type="number" step="0.01" name="creditLimit" value={form.creditLimit} onChange={handleChange} placeholder="Credit limit" required />
      </div>
      <div className="form-group">
        <label>Outstanding (Used) Amount</label>
        <input type="number" step="0.01" name="outstandingAmount" value={form.outstandingAmount} onChange={handleChange} placeholder="Current outstanding" />
      </div>
      <div className="form-group">
        <label>Statement Date (day of month)</label>
        <input type="number" min="1" max="31" name="statementDate" value={form.statementDate} onChange={handleChange} placeholder="5" required />
      </div>
      <div className="form-group">
        <label>Due Date (day of month)</label>
        <input type="number" min="1" max="31" name="dueDate" value={form.dueDate} onChange={handleChange} placeholder="20" required />
      </div>
      <div className="form-group">
        <label>Minimum Due</label>
        <input type="number" step="0.01" name="minDue" value={form.minDue} onChange={handleChange} placeholder="Minimum payment" />
      </div>
      <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : submitLabel}</button>
    </form>
  );
}
