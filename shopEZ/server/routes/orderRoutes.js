const router = require('express').Router();
const c = require('../controller/orderController');
const { protect, authorize } = require('../middleware/auth');

router.post('/orders', protect, authorize('customer'), c.createOrder);
router.get('/orders/my', protect, authorize('customer'), c.myOrders);
router.get('/orders/seller', protect, authorize('seller'), c.sellerOrders);
router.put('/orders/:id/status', protect, authorize('seller', 'admin'), c.updateStatus);
router.put('/orders/:id/cancel', protect, authorize('customer'), c.cancelOrder);
router.post('/orders/:id/return', protect, authorize('customer'), c.requestReturn);
router.put('/orders/:id/return-decision', protect, authorize('seller', 'admin'), c.decideReturn);
router.get('/orders/:id', protect, c.getOrder);

module.exports = router;