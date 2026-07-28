import { useEffect, useState } from 'react';
import { debitCardApi, bankApi } from '../api/endpoints';
import Modal from '../components/common/Modal';
import EmptyState from '../components/common/EmptyState';
import DebitCardForm from '../components/forms/DebitCardForm';
import { formatCurrency } from '../utils/format';

export default function DebitCards() {
  const [cards, setCards] = useState([]);
  const [banks, setBanks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const load = () => {
    setLoading(true);
    Promise.all([debitCardApi.list(), bankApi.list()])
      .then(([cardsRes, banksRes]) => {
        setCards(cardsRes.data.data);
        setBanks(banksRes.data.data);
      })
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleSubmit = async (form) => {
    if (editing) await debitCardApi.update(editing._id, form);
    else await debitCardApi.create(form);
    setModalOpen(false);
    setEditing(null);
    load();
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this debit card?')) return;
    await debitCardApi.remove(id);
    load();
  };

  return (
    <>
      <div className="page-header">
        <h1>Debit Cards</h1>
        <button className="btn btn-primary" onClick={() => { setEditing(null); setModalOpen(true); }}>+ Add Card</button>
      </div>
      <div className="data-table">
        {loading ? (
          <p>Loading...</p>
        ) : cards.length === 0 ? (
          <EmptyState message="No debit cards added" />
        ) : (
          cards.map((card) => (
            <div className="data-item" key={card._id}>
              <div className="data-item-info">
                <h4>{card.bankName} - •••• {card.cardLast4}</h4>
                <p>Daily Limit: {formatCurrency(card.dailyLimit)}</p>
                <p className="text-muted">Linked: {card.bankAccount?.bankName} (•••• {card.bankAccount?.accountNumberLast4})</p>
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
        <Modal title={editing ? 'Edit Debit Card' : 'Add Debit Card'} onClose={() => { setModalOpen(false); setEditing(null); }}>
          <DebitCardForm banks={banks} initialData={editing || {}} onSubmit={handleSubmit} submitLabel={editing ? 'Update Card' : 'Save Card'} />
        </Modal>
      )}
    </>
  );
}
