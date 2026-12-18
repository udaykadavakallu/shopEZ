const router = require('express').Router();
const { register, login, me } = require('../controller/authController');
const { protect } = require('../middleware/auth');

router.post('/register', register);
router.post('/login', login);
router.get('/me', protect, me);

module.exports = router;