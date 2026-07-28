import { useState } from 'react';

const CATEGORIES = ['Food', 'Transport', 'Bills', 'Shopping', 'Health', 'Entertainment', 'Salary', 'Freelance', 'Other'];

export default function TransactionForm({ initialData = {}, onSubmit, submitLabel = 'Save Transaction' }) {
  const [form, setForm] = useState({
    type: initialData.type || 'expense',
    amount: initialData.amount ?? '',
    category: initialData.category || '',
    description: initialData.description || '',
    paymentMethod: initialData.paymentMethod || 'Cash',
    date: initialData.date ? initialData.date.slice(0, 10) : new Date().toISOString().slice(0, 10),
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
        <label>Type</label>
        <select name="type" className="select-input" value={form.type} onChange={handleChange}>
          <option value="expense">Expense</option>
          <option value="income">Income</option>
        </select>
      </div>
      <div className="form-group">
        <label>Amount</label>
        <input type="number" step="0.01" name="amount" value={form.amount} onChange={handleChange} placeholder="Amount" required />
      </div>
      <div className="form-group">
        <label>Category</label>
        <input list="categoryOptions" name="category" value={form.category} onChange={handleChange} placeholder="e.g. Food, Salary" required />
        <datalist id="categoryOptions">
          {CATEGORIES.map((c) => <option key={c} value={c} />)}
        </datalist>
      </div>
      <div className="form-group">
        <label>Description</label>
        <input name="description" value={form.description} onChange={handleChange} placeholder="What was this for?" />
      </div>
      <div className="form-group">
        <label>Payment Method</label>
        <select name="paymentMethod" className="select-input" value={form.paymentMethod} onChange={handleChange}>
          <option value="Cash">Cash</option>
          <option value="Card">Card</option>
          <option value="UPI">UPI</option>
          <option value="Bank Transfer">Bank Transfer</option>
        </select>
      </div>
      <div className="form-group">
        <label>Date</label>
        <input type="date" name="date" value={form.date} onChange={handleChange} required />
      </div>
      <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : submitLabel}</button>
    </form>
  );
}
