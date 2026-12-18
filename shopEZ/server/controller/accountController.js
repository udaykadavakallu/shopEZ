const User = require('../models/User');
const Product = require('../models/Product');

const safe = (u) => ({
  id: u._id,
  name: u.name,
  email: u.email,
  role: u.role,
  phone: u.phone,
  storeName: u.storeName,
  sellerStatus: u.sellerStatus,
  addresses: u.addresses,
});

exports.getProfile = (req, res) => res.json({ user: safe(req.user) });

exports.updateProfile = async (req, res) => {
  try {
    const update = {};
    if (req.body.name !== undefined) {
      if (!String(req.body.name).trim()) {
        return res.status(400).json({ message: 'Name cannot be empty' });
      }
      update.name = String(req.body.name).trim();
    }
    if (req.body.phone !== undefined) update.phone = String(req.body.phone).trim();
    const user = await User.findByIdAndUpdate(req.user._id, update, { new: true });
    res.json({ user: safe(user) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!newPassword || String(newPassword).length < 6) {
      return res.status(400).json({ message: 'New password must be at least 6 characters' });
    }
    const user = await User.findById(req.user._id).select('+password');
    if (!(await user.matchPassword(String(currentPassword || '')))) {
      return res.status(400).json({ message: 'Current password is wrong' });
    }
    user.password = newPassword;
    await user.save();
    res.json({ message: 'Password updated' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.addAddress = async (req, res) => {
  try {
    const { label, fullName, phone, line1, city, state, postalCode } = req.body;
    if (!fullName || !phone || !line1 || !city || !postalCode) {
      return res.status(400).json({ message: 'Please fill in the full address' });
    }
    if (req.user.addresses.length >= 5) {
      return res.status(400).json({ message: 'You can save up to 5 addresses' });
    }
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { $push: { addresses: { label, fullName, phone, line1, city, state, postalCode } } },
      { new: true, runValidators: true }
    );
    res.status(201).json({ addresses: user.addresses });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.deleteAddress = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { $pull: { addresses: { _id: req.params.addressId } } },
      { new: true }
    );
    res.json({ addresses: user.addresses });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getWishlist = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate({
      path: 'wishlist',
      match: { isActive: true },
      populate: { path: 'category', select: 'name' },
    });
    res.json({ products: user.wishlist.filter(Boolean) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.wishlistIds = (req, res) => {
  res.json({ ids: req.user.wishlist.map(String) });
};

exports.toggleWishlist = async (req, res) => {
  try {
    const { productId } = req.params;
    const exists = await Product.exists({ _id: productId, isActive: true });
    if (!exists) return res.status(404).json({ message: 'Product not found' });
    const has = req.user.wishlist.some((id) => id.equals(productId));
    await User.updateOne(
      { _id: req.user._id },
      has ? { $pull: { wishlist: productId } } : { $addToSet: { wishlist: productId } }
    );
    res.json({ inWishlist: !has });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};