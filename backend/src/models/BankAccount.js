const mongoose = require('mongoose');

const bankAccountSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    bankName: { type: String, required: true, trim: true },
    accountType: { type: String, enum: ['Savings', 'Current'], default: 'Savings' },
    // Full account number is AES-256-GCM encrypted, never stored or returned in plain text.
    accountNumberEncrypted: { type: String, required: true, select: false },
    accountNumberLast4: { type: String, required: true },
    balance: { type: Number, required: true, default: 0, min: 0 },
  },
  { timestamps: true }
);

bankAccountSchema.set('toJSON', {
  transform: (_doc, ret) => {
    delete ret.accountNumberEncrypted;
    return ret;
  },
});

module.exports = mongoose.model('BankAccount', bankAccountSchema);
