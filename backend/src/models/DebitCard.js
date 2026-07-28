const mongoose = require('mongoose');

const debitCardSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    bankAccount: { type: mongoose.Schema.Types.ObjectId, ref: 'BankAccount', required: true },
    bankName: { type: String, required: true, trim: true },
    cardLast4: { type: String, required: true, match: [/^\d{4}$/, 'Must be exactly 4 digits'] },
    dailyLimit: { type: Number, required: true, min: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('DebitCard', debitCardSchema);
