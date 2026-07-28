const asyncHandler = require('../utils/asyncHandler');
const BankAccount = require('../models/BankAccount');
const Loan = require('../models/Loan');
const CreditCard = require('../models/CreditCard');
const Transaction = require('../models/Transaction');
const { calculateFinanceHealthScore } = require('../utils/financeHealthScore');

exports.getSummary = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 1);

  const [banks, monthlyAgg, loans, creditCards, recentTransactions] = await Promise.all([
    BankAccount.find({ user: userId }),
    Transaction.aggregate([
      { $match: { user: userId, date: { $gte: monthStart, $lt: monthEnd } } },
      { $group: { _id: '$type', total: { $sum: '$amount' } } },
    ]),
    Loan.find({ user: userId, status: 'active' }),
    CreditCard.find({ user: userId }),
    Transaction.find({ user: userId }).sort('-date').limit(5),
  ]);

  const totalBalance = banks.reduce((sum, b) => sum + b.balance, 0);
  const monthlyIncome = monthlyAgg.find((a) => a._id === 'income')?.total || 0;
  const monthlyExpenses = monthlyAgg.find((a) => a._id === 'expense')?.total || 0;

  const upcomingLoans = loans.filter((l) => {
    const days = Math.ceil((l.nextDueDate - now) / (1000 * 60 * 60 * 24));
    return days >= 0 && days <= 7;
  });
  const overdueLoans = loans.filter((l) => l.nextDueDate < now);
  const overdueCards = creditCards.filter((c) => c.paymentStatus === 'overdue');

  const totalMissedEMIs = loans.reduce((sum, l) => sum + l.missedEMIs, 0);
  const overdueLoanAmount = overdueLoans.reduce((sum, l) => sum + l.emiAmount, 0);
  const avgUtilization = creditCards.length
    ? creditCards.reduce((sum, c) => sum + c.utilization, 0) / creditCards.length
    : 0;

  const financeHealthScore = calculateFinanceHealthScore({
    creditScore: req.user.creditScore || 650,
    missedEMIs: totalMissedEMIs,
    overdueAmount: overdueLoanAmount,
    creditUtilization: avgUtilization,
  });

  res.json({
    success: true,
    data: {
      totalBalance,
      monthlyIncome,
      monthlyExpenses,
      savings: monthlyIncome - monthlyExpenses,
      upcomingEMIs: upcomingLoans.length,
      overduePayments: overdueLoans.length + overdueCards.length,
      financeHealthScore,
      upcomingPayments: upcomingLoans.slice(0, 5),
      recentTransactions,
    },
  });
});
