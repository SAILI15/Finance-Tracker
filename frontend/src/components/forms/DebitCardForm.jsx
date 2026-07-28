import { useState } from 'react';

export default function DebitCardForm({ banks = [], initialData = {}, onSubmit, submitLabel = 'Save Card' }) {
  const [form, setForm] = useState({
    bankAccount: initialData.bankAccount?._id || initialData.bankAccount || '',
    bankName: initialData.bankName || '',
    cardLast4: initialData.cardLast4 || '',
    dailyLimit: initialData.dailyLimit ?? '',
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
      {banks.length === 0 && (
        <p className="form-error">Add a bank account first - debit cards must link to one.</p>
      )}
      <div className="form-group">
        <label>Linked Bank Account</label>
        <select name="bankAccount" className="select-input" value={form.bankAccount} onChange={handleChange} required>
          <option value="">Select bank account</option>
          {banks.map((b) => (
            <option key={b._id} value={b._id}>{b.bankName} (•••• {b.accountNumberLast4})</option>
          ))}
        </select>
      </div>
      <div className="form-group">
        <label>Bank Name (on card)</label>
        <input name="bankName" value={form.bankName} onChange={handleChange} placeholder="Bank name" required />
      </div>
      <div className="form-group">
        <label>Last 4 Digits</label>
        <input name="cardLast4" value={form.cardLast4} onChange={handleChange} maxLength={4} pattern="\d{4}" placeholder="1234" required />
      </div>
      <div className="form-group">
        <label>Daily Spend Limit</label>
        <input type="number" step="0.01" name="dailyLimit" value={form.dailyLimit} onChange={handleChange} placeholder="Daily limit" required />
      </div>
      <button type="submit" className="btn btn-primary" disabled={saving || banks.length === 0}>{saving ? 'Saving...' : submitLabel}</button>
    </form>
  );
}
