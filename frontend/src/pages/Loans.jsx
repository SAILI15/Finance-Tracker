import { useEffect, useState } from 'react';
import { loanApi } from '../api/endpoints';
import Modal from '../components/common/Modal';
import EmptyState from '../components/common/EmptyState';
import LoanForm from '../components/forms/LoanForm';
import { formatCurrency, formatDate } from '../utils/format';

const STATUS_BADGE = {
  overdue: 'badge-danger',
  'due-soon': 'badge-warning',
  upcoming: 'badge-success',
  closed: 'badge-success',
};

export default function Loans() {
  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const load = () => {
    setLoading(true);
    loanApi.list().then(({ data }) => setLoans(data.data)).finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleSubmit = async (form) => {
    if (editing) await loanApi.update(editing._id, form);
    else await loanApi.create(form);
    setModalOpen(false);
    setEditing(null);
    load();
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this loan?')) return;
    await loanApi.remove(id);
    load();
  };

  const handleMarkPaid = async (id) => {
    await loanApi.markPaid(id);
    load();
  };

  return (
    <>
      <div className="page-header">
        <h1>EMI & Loans</h1>
        <button className="btn btn-primary" onClick={() => { setEditing(null); setModalOpen(true); }}>+ Add EMI</button>
      </div>
      <div className="data-table">
        {loading ? (
          <p>Loading...</p>
        ) : loans.length === 0 ? (
          <EmptyState message="No EMIs added" />
        ) : (
          loans.map((loan) => (
            <div className="data-item" key={loan._id}>
              <div className="data-item-info">
                <h4>
                  {loan.loanType} - {loan.bankName}{' '}
                  <span className={`badge ${STATUS_BADGE[loan.paymentStatus]}`}>{loan.paymentStatus}</span>
                </h4>
                <p>Amount: {formatCurrency(loan.loanAmount)} | Interest: {loan.interestRate}% | Tenure: {loan.tenureMonths} months</p>
                <p>Due: {formatDate(loan.nextDueDate)} | Outstanding: {formatCurrency(loan.outstandingAmount)} | Missed EMIs: {loan.missedEMIs}</p>
              </div>
              <div className="data-item-amount">{formatCurrency(loan.emiAmount)}</div>
              <div className="data-item-actions">
                <button className="btn btn-secondary" onClick={() => handleMarkPaid(loan._id)}>Mark Paid</button>
                <button className="btn btn-secondary" onClick={() => { setEditing(loan); setModalOpen(true); }}>Edit</button>
                <button className="btn btn-danger" onClick={() => handleDelete(loan._id)}>Delete</button>
              </div>
            </div>
          ))
        )}
      </div>
      {modalOpen && (
        <Modal title={editing ? 'Edit Loan' : 'Add EMI'} onClose={() => { setModalOpen(false); setEditing(null); }}>
          <LoanForm initialData={editing || {}} onSubmit={handleSubmit} submitLabel={editing ? 'Update Loan' : 'Save EMI'} />
        </Modal>
      )}
    </>
  );
}
