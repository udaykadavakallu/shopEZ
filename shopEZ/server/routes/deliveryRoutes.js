const router = require('express').Router();
const c = require('../controller/deliveryController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect, authorize('delivery'));

router.get('/available', c.available);
router.get('/mine', c.mine);
router.post('/:id/claim', c.claim);
router.post('/:id/complete', c.complete);

router.get('/returns/available', c.availableReturns);
router.post('/returns/:id/claim', c.claimReturn);
router.post('/returns/:id/complete', c.completeReturn);

module.exports = router;