const router = require('express').Router();
const { protect } = require('../middleware/authMiddleware');
const validate = require('../middleware/validate');
const { loanSchema } = require('../validators');
const ctrl = require('../controllers/loanController');

router.use(protect);
router.route('/')
  .get(ctrl.getLoans)
  .post(validate(loanSchema), ctrl.createLoan);

router.route('/:id')
  .patch(validate(loanSchema.partial()), ctrl.updateLoan)
  .delete(ctrl.deleteLoan);

router.patch('/:id/mark-paid', ctrl.markLoanPaid);

module.exports = router;
