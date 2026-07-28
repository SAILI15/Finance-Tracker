const router = require('express').Router();
const { protect } = require('../middleware/authMiddleware');
const { authLimiter } = require('../middleware/security');
const validate = require('../middleware/validate');
const { registerSchema, loginSchema } = require('../validators');
const ctrl = require('../controllers/authController');

router.post('/register', authLimiter, validate(registerSchema), ctrl.register);
router.post('/login', authLimiter, validate(loginSchema), ctrl.login);
router.post('/logout', ctrl.logout);
router.get('/me', protect, ctrl.getMe);

module.exports = router;
