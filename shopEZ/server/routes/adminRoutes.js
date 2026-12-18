const router = require('express').Router();
const c = require('../controller/adminController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect, authorize('admin'));

router.get('/stats', c.stats);
router.get('/users', c.listUsers);
router.post('/users', c.createStaff);
router.put('/users/:id', c.updateUser);
router.get('/orders', c.allOrders);

module.exports = router;