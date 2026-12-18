const router = require('express').Router();
const c = require('../controller/inventoryController');
const { protect, authorize } = require('../middleware/auth');

router.get('/inventory', protect, authorize('seller', 'admin'), c.myInventory);
router.post('/inventory/:id/restock', protect, authorize('seller', 'admin'), c.restock);

module.exports = router;