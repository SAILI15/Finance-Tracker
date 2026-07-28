const router = require('express').Router();
const { protect } = require('../middleware/authMiddleware');
const ctrl = require('../controllers/reportController');

router.use(protect);
router.get('/monthly', ctrl.getMonthlySummary);
router.get('/trend', ctrl.getTrend);

module.exports = router;
