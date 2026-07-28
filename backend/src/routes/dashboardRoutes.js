const router = require('express').Router();
const { protect } = require('../middleware/authMiddleware');
const ctrl = require('../controllers/dashboardController');

router.get('/summary', protect, ctrl.getSummary);

module.exports = router;
