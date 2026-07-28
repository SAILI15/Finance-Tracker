import { useState } from 'react';

export default function LoanForm({ initialData = {}, onSubmit, submitLabel = 'Save Loan' }) {
  const [form, setForm] = useState({
    loanType: initialData.loanType || '',
    bankName: initialData.bankName || '',
    loanAmount: initialData.loanAmount ?? '',
    interestRate: initialData.interestRate ?? '',
    tenureMonths: initialData.tenureMonths ?? '',
    emiAmount: initialData.emiAmount ?? '',
    outstandingAmount: initialData.outstandingAmount ?? '',
    nextDueDate: initialData.nextDueDate ? initialData.nextDueDate.slice(0, 10) : '',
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
        <label>Loan Type</label>
        <input name="loanType" value={form.loanType} onChange={handleChange} placeholder="Home Loan, Car Loan, etc." required />
      </div>
      <div className="form-group">
        <label>Bank Name</label>
        <input name="bankName" value={form.bankName} onChange={handleChange} placeholder="Bank name" required />
      </div>
      <div className="form-group">
        <label>Loan Amount</label>
        <input type="number" step="0.01" name="loanAmount" value={form.loanAmount} onChange={handleChange} placeholder="Total loan amount" required />
      </div>
      <div className="form-group">
        <label>Interest Rate (%)</label>
        <input type="number" step="0.01" name="interestRate" value={form.interestRate} onChange={handleChange} placeholder="Annual interest rate" required />
      </div>
      <div className="form-group">
        <label>Tenure (months)</label>
        <input type="number" name="tenureMonths" value={form.tenureMonths} onChange={handleChange} placeholder="Loan tenure in months" required />
      </div>
      <div className="form-group">
        <label>EMI Amount</label>
        <input type="number" step="0.01" name="emiAmount" value={form.emiAmount} onChange={handleChange} placeholder="Monthly EMI" required />
      </div>
      <div className="form-group">
        <label>Outstanding Amount</label>
        <input type="number" step="0.01" name="outstandingAmount" value={form.outstandingAmount} onChange={handleChange} placeholder="Remaining amount" required />
      </div>
      <div className="form-group">
        <label>Next EMI Due Date</label>
        <input type="date" name="nextDueDate" value={form.nextDueDate} onChange={handleChange} required />
      </div>
      <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : submitLabel}</button>
    </form>
  );
}
