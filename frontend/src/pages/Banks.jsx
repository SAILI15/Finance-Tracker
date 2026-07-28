import { useEffect, useState } from 'react';
import { bankApi } from '../api/endpoints';
import Modal from '../components/common/Modal';
import EmptyState from '../components/common/EmptyState';
import BankForm from '../components/forms/BankForm';
import { formatCurrency } from '../utils/format';

export default function Banks() {
  const [banks, setBanks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const load = () => {
    setLoading(true);
    bankApi.list().then(({ data }) => setBanks(data.data)).finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleSubmit = async (form) => {
    if (editing) await bankApi.update(editing._id, form);
    else await bankApi.create(form);
    setModalOpen(false);
    setEditing(null);
    load();
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this bank account?')) return;
    await bankApi.remove(id);
    load();
  };

  return (
    <>
      <div className="page-header">
        <h1>Bank Accounts</h1>
        <button className="btn btn-primary" onClick={() => { setEditing(null); setModalOpen(true); }}>+ Add Bank</button>
      </div>
      <div className="data-table">
        {loading ? (
          <p>Loading...</p>
        ) : banks.length === 0 ? (
          <EmptyState message="No bank accounts added" />
        ) : (
          banks.map((bank) => (
            <div className="data-item" key={bank._id}>
              <div className="data-item-info">
                <h4>{bank.bankName}</h4>
                <p>Account: •••• {bank.accountNumberLast4} ({bank.accountType})</p>
              </div>
              <div className="data-item-amount">{formatCurrency(bank.balance)}</div>
              <div className="data-item-actions">
                <button className="btn btn-secondary" onClick={() => { setEditing(bank); setModalOpen(true); }}>Edit</button>
                <button className="btn btn-danger" onClick={() => handleDelete(bank._id)}>Delete</button>
              </div>
            </div>
          ))
        )}
      </div>
      {modalOpen && (
        <Modal title={editing ? 'Edit Bank' : 'Add Bank'} onClose={() => { setModalOpen(false); setEditing(null); }}>
          <BankForm initialData={editing || {}} onSubmit={handleSubmit} submitLabel={editing ? 'Update Bank' : 'Save Bank'} />
        </Modal>
      )}
    </>
  );
}
