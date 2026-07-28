const router = require('express').Router();
const { creditCardRouter, debitCardRouter } = require('./cardRoutes');

router.use('/auth', require('./authRoutes'));
router.use('/users', require('./userRoutes'));
router.use('/banks', require('./bankRoutes'));
router.use('/loans', require('./loanRoutes'));
router.use('/credit-cards', creditCardRouter);
router.use('/debit-cards', debitCardRouter);
router.use('/transactions', require('./transactionRoutes'));
router.use('/dashboard', require('./dashboardRoutes'));
router.use('/reports', require('./reportRoutes'));
router.use('/admin', require('./adminRoutes'));

module.exports = router;
