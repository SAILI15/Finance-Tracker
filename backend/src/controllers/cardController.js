const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const CreditCard = require('../models/CreditCard');
const DebitCard = require('../models/DebitCard');
const BankAccount = require('../models/BankAccount');

// --- Credit Cards ---

exports.getCreditCards = asyncHandler(async (req, res) => {
  const cards = await CreditCard.find({ user: req.user._id }).sort('-createdAt');
  res.json({ success: true, count: cards.length, data: cards });
});

exports.createCreditCard = asyncHandler(async (req, res) => {
  const card = await CreditCard.create({ ...req.body, user: req.user._id });
  res.status(201).json({ success: true, data: card });
});

exports.updateCreditCard = asyncHandler(async (req, res) => {
  const card = await CreditCard.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    req.body,
    { new: true, runValidators: true }
  );
  if (!card) throw new ApiError(404, 'Credit card not found');
  res.json({ success: true, data: card });
});

exports.deleteCreditCard = asyncHandler(async (req, res) => {
  const card = await CreditCard.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!card) throw new ApiError(404, 'Credit card not found');
  res.json({ success: true, message: 'Credit card deleted' });
});

// --- Debit Cards ---

exports.getDebitCards = asyncHandler(async (req, res) => {
  const cards = await DebitCard.find({ user: req.user._id })
    .populate('bankAccount', 'bankName accountNumberLast4')
    .sort('-createdAt');
  res.json({ success: true, count: cards.length, data: cards });
});

exports.createDebitCard = asyncHandler(async (req, res) => {
  const account = await BankAccount.findOne({ _id: req.body.bankAccount, user: req.user._id });
  if (!account) throw new ApiError(404, 'Linked bank account not found');

  const card = await DebitCard.create({ ...req.body, user: req.user._id });
  res.status(201).json({ success: true, data: card });
});

exports.updateDebitCard = asyncHandler(async (req, res) => {
  if (req.body.bankAccount) {
    const account = await BankAccount.findOne({ _id: req.body.bankAccount, user: req.user._id });
    if (!account) throw new ApiError(404, 'Linked bank account not found');
  }
  const card = await DebitCard.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    req.body,
    { new: true, runValidators: true }
  );
  if (!card) throw new ApiError(404, 'Debit card not found');
  res.json({ success: true, data: card });
});

exports.deleteDebitCard = asyncHandler(async (req, res) => {
  const card = await DebitCard.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!card) throw new ApiError(404, 'Debit card not found');
  res.json({ success: true, message: 'Debit card deleted' });
});
