import { useEffect, useState } from 'react';
import { creditCardApi } from '../api/endpoints';
import Modal from '../components/common/Modal';
import EmptyState from '../components/common/EmptyState';
import CreditCardForm from '../components/forms/CreditCardForm';
import { formatCurrency } from '../utils/format';

const STATUS_BADGE = {
  overdue: 'badge-danger',
  'due-soon': 'badge-warning',
  upcoming: 'badge-success',
  'no-dues': 'badge-success',
};

export default function CreditCards() {
  const [cards, setCards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const load = () => {
    setLoading(true);
    creditCardApi.list().then(({ data }) => setCards(data.data)).finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleSubmit = async (form) => {
    if (editing) await creditCardApi.update(editing._id, form);
    else await creditCardApi.create(form);
    setModalOpen(false);
    setEditing(null);
    load();
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this credit card?')) return;
    await creditCardApi.remove(id);
    load();
  };

  return (
    <>
      <div className="page-header">
        <h1>Credit Cards</h1>
        <button className="btn btn-primary" onClick={() => { setEditing(null); setModalOpen(true); }}>+ Add Card</button>
      </div>
      <div className="data-table">
        {loading ? (
          <p>Loading...</p>
        ) : cards.length === 0 ? (
          <EmptyState message="No credit cards added" />
        ) : (
          cards.map((card) => (
            <div className="data-item" key={card._id}>
              <div className="data-item-info">
                <h4>
                  {card.bankName} - •••• {card.cardLast4}{' '}
                  <span className={`badge ${STATUS_BADGE[card.paymentStatus]}`}>{card.paymentStatus}</span>
                </h4>
                <p>Limit: {formatCurrency(card.creditLimit)} | Used: {formatCurrency(card.outstandingAmount)} | Available: {formatCurrency(card.availableLimit)}</p>
                <p>Utilization: {card.utilization}% | Statement: day {card.statementDate} | Due: day {card.dueDate} | Min Due: {formatCurrency(card.minDue)}</p>
              </div>
              <div className="data-item-actions">
                <button className="btn btn-secondary" onClick={() => { setEditing(card); setModalOpen(true); }}>Edit</button>
                <button className="btn btn-danger" onClick={() => handleDelete(card._id)}>Delete</button>
              </div>
            </div>
          ))
        )}
      </div>
      {modalOpen && (
        <Modal title={editing ? 'Edit Credit Card' : 'Add Credit Card'} onClose={() => { setModalOpen(false); setEditing(null); }}>
          <CreditCardForm initialData={editing || {}} onSubmit={handleSubmit} submitLabel={editing ? 'Update Card' : 'Save Card'} />
        </Modal>
      )}
    </>
  );
}
