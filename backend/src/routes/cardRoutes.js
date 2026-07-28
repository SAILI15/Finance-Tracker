const express = require('express');
const { protect } = require('../middleware/authMiddleware');
const validate = require('../middleware/validate');
const { creditCardSchema, debitCardSchema } = require('../validators');
const ctrl = require('../controllers/cardController');

// Two separate routers (not one mounted at "/") so each only ever handles
// requests under its own explicit prefix - see index.js.
const creditCardRouter = express.Router();
creditCardRouter.use(protect);
creditCardRouter.route('/')
  .get(ctrl.getCreditCards)
  .post(validate(creditCardSchema), ctrl.createCreditCard);
creditCardRouter.route('/:id')
  .patch(validate(creditCardSchema.partial()), ctrl.updateCreditCard)
  .delete(ctrl.deleteCreditCard);

const debitCardRouter = express.Router();
debitCardRouter.use(protect);
debitCardRouter.route('/')
  .get(ctrl.getDebitCards)
  .post(validate(debitCardSchema), ctrl.createDebitCard);
debitCardRouter.route('/:id')
  .patch(validate(debitCardSchema.partial()), ctrl.updateDebitCard)
  .delete(ctrl.deleteDebitCard);

module.exports = { creditCardRouter, debitCardRouter };
