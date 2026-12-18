const router = require('express').Router();
const c = require('../controller/earningsController');
const { protect, authorize } = require('../middleware/auth');

router.get('/earnings/seller', protect, authorize('seller'), c.sellerEarnings);
router.get('/admin/earnings', protect, authorize('admin'), c.adminEarnings);
router.post('/admin/payouts', protect, authorize('admin'), c.createPayout);

module.exports = router;