const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const Transaction = require('../models/Transaction');

exports.getTransactions = asyncHandler(async (req, res) => {
  const { type, category, startDate, endDate } = req.query;
  const filter = { user: req.user._id };

  if (type) filter.type = type;
  if (category) filter.category = category;
  if (startDate || endDate) {
    filter.date = {};
    if (startDate) filter.date.$gte = new Date(startDate);
    if (endDate) filter.date.$lte = new Date(endDate);
  }

  const transactions = await Transaction.find(filter).sort('-date');
  res.json({ success: true, count: transactions.length, data: transactions });
});

exports.createTransaction = asyncHandler(async (req, res) => {
  const transaction = await Transaction.create({ ...req.body, user: req.user._id });
  res.status(201).json({ success: true, data: transaction });
});

exports.updateTransaction = asyncHandler(async (req, res) => {
  const transaction = await Transaction.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    req.body,
    { new: true, runValidators: true }
  );
  if (!transaction) throw new ApiError(404, 'Transaction not found');
  res.json({ success: true, data: transaction });
});

exports.deleteTransaction = asyncHandler(async (req, res) => {
  const transaction = await Transaction.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!transaction) throw new ApiError(404, 'Transaction not found');
  res.json({ success: true, message: 'Transaction deleted' });
});
