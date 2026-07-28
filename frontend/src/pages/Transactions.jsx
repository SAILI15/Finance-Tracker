import { useEffect, useState } from 'react';
import { transactionApi } from '../api/endpoints';
import Modal from '../components/common/Modal';
import EmptyState from '../components/common/EmptyState';
import TransactionForm from '../components/forms/TransactionForm';
import { formatCurrency, formatDate } from '../utils/format';

export default function Transactions() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [filters, setFilters] = useState({ type: '', category: '', startDate: '', endDate: '' });

  const load = (params = {}) => {
    setLoading(true);
    const query = Object.fromEntries(Object.entries(params).filter(([, v]) => v));
    transactionApi.list(query).then(({ data }) => setTransactions(data.data)).finally(() => setLoading(false));
  };

  useEffect(() => load(), []);

  const handleSubmit = async (form) => {
    if (editing) await transactionApi.update(editing._id, form);
    else await transactionApi.create(form);
    setModalOpen(false);
    setEditing(null);
    load(filters);
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this transaction?')) return;
    await transactionApi.remove(id);
    load(filters);
  };

  return (
    <>
      <div className="page-header">
        <h1>Transactions</h1>
        <button className="btn btn-primary" onClick={() => { setEditing(null); setModalOpen(true); }}>+ Add Transaction</button>
      </div>

      <div className="filter-bar">
        <select className="select-input" value={filters.type} onChange={(e) => setFilters({ ...filters, type: e.target.value })}>
          <option value="">All Types</option>
          <option value="income">Income</option>
          <option value="expense">Expense</option>
        </select>
        <input type="date" className="input-date" value={filters.startDate} onChange={(e) => setFilters({ ...filters, startDate: e.target.value })} />
        <input type="date" className="input-date" value={filters.endDate} onChange={(e) => setFilters({ ...filters, endDate: e.target.value })} />
        <button className="btn btn-secondary" onClick={() => load(filters)}>Filter</button>
      </div>

      <div className="data-table">
        {loading ? (
          <p>Loading...</p>
        ) : transactions.length === 0 ? (
          <EmptyState message="No transactions recorded" />
        ) : (
          transactions.map((t) => (
            <div className="data-item" key={t._id}>
              <div className="data-item-info">
                <h4>{t.category}</h4>
                <p>{t.description} - {formatDate(t.date)}</p>
                <p className="text-muted">{t.paymentMethod}</p>
              </div>
              <div className={`data-item-amount ${t.type === 'expense' ? 'text-danger' : 'text-success'}`}>
                {t.type === 'expense' ? '-' : '+'}
                {formatCurrency(t.amount)}
              </div>
              <div className="data-item-actions">
                <button className="btn btn-secondary" onClick={() => { setEditing(t); setModalOpen(true); }}>Edit</button>
                <button className="btn btn-danger" onClick={() => handleDelete(t._id)}>Delete</button>
              </div>
            </div>
          ))
        )}
      </div>

      {modalOpen && (
        <Modal title={editing ? 'Edit Transaction' : 'Add Transaction'} onClose={() => { setModalOpen(false); setEditing(null); }}>
          <TransactionForm initialData={editing || {}} onSubmit={handleSubmit} submitLabel={editing ? 'Update' : 'Save Transaction'} />
        </Modal>
      )}
    </>
  );
}
