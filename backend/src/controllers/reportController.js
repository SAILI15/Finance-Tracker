const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const Transaction = require('../models/Transaction');

// GET /api/reports/monthly?month=YYYY-MM
exports.getMonthlySummary = asyncHandler(async (req, res) => {
  const month = req.query.month || new Date().toISOString().slice(0, 7);
  if (!/^\d{4}-\d{2}$/.test(month)) throw new ApiError(400, 'month must be in YYYY-MM format');

  const [year, mon] = month.split('-').map(Number);
  const start = new Date(year, mon - 1, 1);
  const end = new Date(year, mon, 1);
  const userId = req.user._id;

  const [totals, categoryBreakdown] = await Promise.all([
    Transaction.aggregate([
      { $match: { user: userId, date: { $gte: start, $lt: end } } },
      { $group: { _id: '$type', total: { $sum: '$amount' } } },
    ]),
    Transaction.aggregate([
      { $match: { user: userId, type: 'expense', date: { $gte: start, $lt: end } } },
      { $group: { _id: '$category', total: { $sum: '$amount' } } },
      { $sort: { total: -1 } },
    ]),
  ]);

  const income = totals.find((t) => t._id === 'income')?.total || 0;
  const expenses = totals.find((t) => t._id === 'expense')?.total || 0;
  const savings = income - expenses;
  const savingsRate = income > 0 ? +((savings / income) * 100).toFixed(1) : 0;

  res.json({
    success: true,
    data: {
      month,
      income,
      expenses,
      savings,
      savingsRate,
      categoryBreakdown: categoryBreakdown.map((c) => ({ category: c._id, total: c.total })),
    },
  });
});

// GET /api/reports/trend?months=6 - income vs expense for the last N months
exports.getTrend = asyncHandler(async (req, res) => {
  const months = Math.min(Math.max(parseInt(req.query.months, 10) || 6, 1), 24);
  const userId = req.user._id;
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth() - (months - 1), 1);

  const rows = await Transaction.aggregate([
    { $match: { user: userId, date: { $gte: start } } },
    {
      $group: {
        _id: { year: { $year: '$date' }, month: { $month: '$date' }, type: '$type' },
        total: { $sum: '$amount' },
      },
    },
  ]);

  const buckets = [];
  for (let i = months - 1; i >= 0; i -= 1) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    buckets.push({ year: d.getFullYear(), month: d.getMonth() + 1, label: d.toISOString().slice(0, 7) });
  }

  const data = buckets.map((b) => {
    const income = rows.find((r) => r._id.year === b.year && r._id.month === b.month && r._id.type === 'income');
    const expense = rows.find((r) => r._id.year === b.year && r._id.month === b.month && r._id.type === 'expense');
    return { month: b.label, income: income?.total || 0, expense: expense?.total || 0 };
  });

  res.json({ success: true, data });
});
