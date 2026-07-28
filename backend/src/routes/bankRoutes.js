const router = require('express').Router();
const { protect } = require('../middleware/authMiddleware');
const validate = require('../middleware/validate');
const { bankAccountSchema } = require('../validators');
const ctrl = require('../controllers/bankController');

router.use(protect);
router.route('/')
  .get(ctrl.getBanks)
  .post(validate(bankAccountSchema), ctrl.createBank);

router.route('/:id')
  .patch(validate(bankAccountSchema.partial()), ctrl.updateBank)
  .delete(ctrl.deleteBank);

module.exports = router;
