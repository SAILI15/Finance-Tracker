const mongoose = require('mongoose');

const loanSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    loanType: { type: String, required: true, trim: true }, // Home, Car, Personal, Education...
    bankName: { type: String, required: true, trim: true },
    loanAmount: { type: Number, required: true, min: 0 },
    interestRate: { type: Number, required: true, min: 0 },
    tenureMonths: { type: Number, required: true, min: 1 },
    emiAmount: { type: Number, required: true, min: 0 },
    outstandingAmount: { type: Number, required: true, min: 0 },
    nextDueDate: { type: Date, required: true },
    missedEMIs: { type: Number, default: 0, min: 0 },
    status: { type: String, enum: ['active', 'closed'], default: 'active' },
  },
  { timestamps: true }
);

loanSchema.index({ user: 1, nextDueDate: 1 });

// Computed, not stored - always reflects "right now" instead of going stale.
loanSchema.virtual('paymentStatus').get(function paymentStatus() {
  if (this.status === 'closed') return 'closed';
  const diffDays = Math.ceil((this.nextDueDate - new Date()) / (1000 * 60 * 60 * 24));
  if (diffDays < 0) return 'overdue';
  if (diffDays <= 3) return 'due-soon';
  return 'upcoming';
});

loanSchema.set('toJSON', { virtuals: true });

module.exports = mongoose.model('Loan', loanSchema);
