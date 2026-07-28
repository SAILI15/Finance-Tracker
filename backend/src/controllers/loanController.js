const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const Loan = require('../models/Loan');

exports.getLoans = asyncHandler(async (req, res) => {
  const loans = await Loan.find({ user: req.user._id }).sort('nextDueDate');
  res.json({ success: true, count: loans.length, data: loans });
});

exports.createLoan = asyncHandler(async (req, res) => {
  const loan = await Loan.create({ ...req.body, user: req.user._id });
  res.status(201).json({ success: true, data: loan });
});

exports.updateLoan = asyncHandler(async (req, res) => {
  const loan = await Loan.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    req.body,
    { new: true, runValidators: true }
  );
  if (!loan) throw new ApiError(404, 'Loan not found');
  res.json({ success: true, data: loan });
});

exports.deleteLoan = asyncHandler(async (req, res) => {
  const loan = await Loan.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!loan) throw new ApiError(404, 'Loan not found');
  res.json({ success: true, message: 'Loan deleted' });
});

// Advances the loan to its next billing cycle. If it was already overdue when
// marked paid, that cycle counts toward missedEMIs.
exports.markLoanPaid = asyncHandler(async (req, res) => {
  const loan = await Loan.findOne({ _id: req.params.id, user: req.user._id });
  if (!loan) throw new ApiError(404, 'Loan not found');

  const wasOverdue = loan.nextDueDate < new Date();
  if (wasOverdue) loan.missedEMIs += 1;

  loan.outstandingAmount = Math.max(0, loan.outstandingAmount - loan.emiAmount);
  const next = new Date(loan.nextDueDate);
  next.setMonth(next.getMonth() + 1);
  loan.nextDueDate = next;
  if (loan.outstandingAmount <= 0) loan.status = 'closed';

  await loan.save();
  res.json({ success: true, data: loan });
});
