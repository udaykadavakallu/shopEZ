const router = require('express').Router();
const c = require('../controller/catalogController');
const { protect, authorize } = require('../middleware/auth');

router.get('/products', c.listProducts);
router.get('/products/:id', c.getProduct);
router.post('/products', protect, authorize('seller', 'admin'), c.createProduct);
router.put('/products/:id', protect, authorize('seller', 'admin'), c.updateProduct);

router.get('/categories', c.listCategories);
router.post('/categories', protect, authorize('seller', 'admin'), c.createCategory);

module.exports = router;