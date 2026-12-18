const router = require('express').Router();
const c = require('../controller/accountController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.get('/profile', c.getProfile);
router.put('/profile', c.updateProfile);
router.put('/password', c.changePassword);

router.post('/addresses', authorize('customer'), c.addAddress);
router.delete('/addresses/:addressId', authorize('customer'), c.deleteAddress);

router.get('/wishlist', authorize('customer'), c.getWishlist);
router.get('/wishlist/ids', authorize('customer'), c.wishlistIds);
router.post('/wishlist/:productId', authorize('customer'), c.toggleWishlist);

module.exports = router;