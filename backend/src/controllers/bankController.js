const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const BankAccount = require('../models/BankAccount');
const { encrypt } = require('../utils/encryption');

exports.getBanks = asyncHandler(async (req, res) => {
  const banks = await BankAccount.find({ user: req.user._id }).sort('-createdAt');
  res.json({ success: true, count: banks.length, data: banks });
});

exports.createBank = asyncHandler(async (req, res) => {
  const { bankName, accountType, accountNumber, balance } = req.body;
  const bank = await BankAccount.create({
    user: req.user._id,
    bankName,
    accountType,
    accountNumberEncrypted: encrypt(accountNumber),
    accountNumberLast4: accountNumber.slice(-4),
    balance,
  });
  res.status(201).json({ success: true, data: bank });
});

exports.updateBank = asyncHandler(async (req, res) => {
  const bank = await BankAccount.findOne({ _id: req.params.id, user: req.user._id });
  if (!bank) throw new ApiError(404, 'Bank account not found');

  const { bankName, accountType, accountNumber, balance } = req.body;
  if (bankName !== undefined) bank.bankName = bankName;
  if (accountType !== undefined) bank.accountType = accountType;
  if (balance !== undefined) bank.balance = balance;
  if (accountNumber) {
    bank.accountNumberEncrypted = encrypt(accountNumber);
    bank.accountNumberLast4 = accountNumber.slice(-4);
  }
  await bank.save();
  res.json({ success: true, data: bank });
});

exports.deleteBank = asyncHandler(async (req, res) => {
  const bank = await BankAccount.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!bank) throw new ApiError(404, 'Bank account not found');
  res.json({ success: true, message: 'Bank account deleted' });
});
