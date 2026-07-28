const router = require('express').Router();
const { protect, authorize } = require('../middleware/authMiddleware');
const ctrl = require('../controllers/adminController');

router.use(protect, authorize('admin'));
router.get('/users', ctrl.getAllUsers);
router.get('/stats', ctrl.getStats);
router.patch('/users/:id/role', ctrl.updateUserRole);
router.patch('/users/:id/status', ctrl.updateUserStatus);

module.exports = router;
