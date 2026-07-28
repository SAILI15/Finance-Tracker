import { useState } from 'react';

export default function BankForm({ initialData = {}, onSubmit, submitLabel = 'Save Bank' }) {
  const [form, setForm] = useState({
    bankName: initialData.bankName || '',
    accountType: initialData.accountType || 'Savings',
    accountNumber: '',
    balance: initialData.balance ?? '',
  });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    const payload = { ...form };
    if (!payload.accountNumber) delete payload.accountNumber; // keep existing on edit
    try {
      await onSubmit(payload);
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
        <label>Account Type</label>
        <select name="accountType" className="select-input" value={form.accountType} onChange={handleChange}>
          <option value="Savings">Savings</option>
          <option value="Current">Current</option>
        </select>
      </div>
      <div className="form-group">
        <label>Account Number</label>
        <input
          name="accountNumber"
          value={form.accountNumber}
          onChange={handleChange}
          placeholder={initialData.accountNumberLast4 ? `Ending in ${initialData.accountNumberLast4} - leave blank to keep` : 'Account number'}
          required={!initialData.accountNumberLast4}
        />
      </div>
      <div className="form-group">
        <label>Current Balance</label>
        <input type="number" step="0.01" name="balance" value={form.balance} onChange={handleChange} placeholder="Current balance" required />
      </div>
      <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : submitLabel}</button>
    </form>
  );
}
