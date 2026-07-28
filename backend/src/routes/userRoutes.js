const router = require('express').Router();
const { protect } = require('../middleware/authMiddleware');
const validate = require('../middleware/validate');
const { updateProfileSchema, changePasswordSchema } = require('../validators');
const ctrl = require('../controllers/userController');

router.use(protect);
router.patch('/profile', validate(updateProfileSchema), ctrl.updateProfile);
router.patch('/password', validate(changePasswordSchema), ctrl.changePassword);

module.exports = router;
