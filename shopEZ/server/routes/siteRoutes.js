const router = require('express').Router();
const c = require('../controller/siteController');
const { protect, authorize } = require('../middleware/auth');

const admin = [protect, authorize('admin')];

router.get('/site', c.publicSite);

router.get('/admin/settings', ...admin, c.getSettings);
router.put('/admin/settings', ...admin, c.updateSettings);

router.get('/admin/banners', ...admin, c.listBanners);
router.post('/admin/banners', ...admin, c.createBanner);
router.put('/admin/banners/:id', ...admin, c.updateBanner);
router.delete('/admin/banners/:id', ...admin, c.deleteBanner);

router.get('/admin/categories', ...admin, c.adminCategories);
router.put('/admin/categories/:id', ...admin, c.updateCategory);
router.delete('/admin/categories/:id', ...admin, c.deleteCategory);

module.exports = router;