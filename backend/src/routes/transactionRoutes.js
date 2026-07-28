const router = require('express').Router();
const { protect } = require('../middleware/authMiddleware');
const validate = require('../middleware/validate');
const { transactionSchema } = require('../validators');
const ctrl = require('../controllers/transactionController');

router.use(protect);
router.route('/')
  .get(ctrl.getTransactions)
  .post(validate(transactionSchema), ctrl.createTransaction);

router.route('/:id')
  .patch(validate(transactionSchema.partial()), ctrl.updateTransaction)
  .delete(ctrl.deleteTransaction);

module.exports = router;
