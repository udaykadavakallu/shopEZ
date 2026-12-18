const router = require('express').Router();
const c = require('../controller/reportsController');
const { protect, authorize } = require('../middleware/auth');

router.get('/reports/seller', protect, authorize('seller'), c.sellerReport);
router.get('/reports/admin', protect, authorize('admin'), c.adminReport);
router.get('/reports/stock-logs', protect, authorize('seller', 'admin'), c.stockLogs);

module.exports = router;