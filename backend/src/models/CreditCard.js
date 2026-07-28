const mongoose = require('mongoose');

const creditCardSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    bankName: { type: String, required: true, trim: true },
    // Only last 4 digits are ever stored. No full number, no CVV, no PIN - those
    // fields do not exist anywhere in this schema by design.
    cardLast4: { type: String, required: true, match: [/^\d{4}$/, 'Must be exactly 4 digits'] },
    creditLimit: { type: Number, required: true, min: 0 },
    outstandingAmount: { type: Number, default: 0, min: 0 },
    statementDate: { type: Number, required: true, min: 1, max: 31 }, // day of month
    dueDate: { type: Number, required: true, min: 1, max: 31 }, // day of month
    minDue: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true }
);

creditCardSchema.virtual('availableLimit').get(function availableLimit() {
  return Math.max(this.creditLimit - this.outstandingAmount, 0);
});

creditCardSchema.virtual('utilization').get(function utilization() {
  return this.creditLimit > 0 ? +((this.outstandingAmount / this.creditLimit) * 100).toFixed(1) : 0;
});

// Simplified estimate: compares today's day-of-month to the due-date day-of-month.
// It does not track individual billing-cycle payment confirmations - see README
// "Known limitations" for what a fuller implementation would add.
creditCardSchema.virtual('paymentStatus').get(function paymentStatus() {
  if (this.outstandingAmount <= 0) return 'no-dues';
  const diff = this.dueDate - new Date().getDate();
  if (diff < 0) return 'overdue';
  if (diff <= 3) return 'due-soon';
  return 'upcoming';
});

creditCardSchema.set('toJSON', { virtuals: true });

module.exports = mongoose.model('CreditCard', creditCardSchema);
