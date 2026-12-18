const User = require('../models/User');
const Order = require('../models/Order');
const Product = require('../models/Product');
const notify = require('../utils/notify');

exports.stats = async (req, res) => {
  try {
    const [customers, sellers, pendingSellers, products, orders, revenueAgg] =
      await Promise.all([
        User.countDocuments({ role: 'customer' }),
        User.countDocuments({ role: 'seller' }),
        User.countDocuments({ role: 'seller', sellerStatus: 'pending' }),
        Product.countDocuments(),
        Order.countDocuments(),
        Order.aggregate([
          { $match: { status: { $nin: ['cancelled', 'returned'] } } },
          { $group: { _id: null, total: { $sum: '$totalAmount' } } },
        ]),
      ]);
    res.json({
      customers, sellers, pendingSellers, products, orders,
      revenue: revenueAgg[0]?.total || 0,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.listUsers = async (req, res) => {
  try {
    const filter = {};
    if (req.query.role) filter.role = req.query.role;
    const users = await User.find(filter).sort('-createdAt');
    res.json({ users });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateUser = async (req, res) => {
  try {
    if (req.params.id === String(req.user._id)) {
      return res.status(400).json({ message: 'You cannot change your own account here' });
    }
    const target = await User.findById(req.params.id);
    if (!target) return res.status(404).json({ message: 'User not found' });

    const update = {};
    if (typeof req.body.isActive === 'boolean') update.isActive = req.body.isActive;
    if (
      target.role === 'seller' &&
      ['pending', 'approved', 'rejected'].includes(req.body.sellerStatus)
    ) {
      update.sellerStatus = req.body.sellerStatus;
    }
    const user = await User.findByIdAndUpdate(req.params.id, update, { new: true });
    if (update.sellerStatus && update.sellerStatus !== target.sellerStatus) {
  await notify(target._id, {
    message: `Your seller account was ${update.sellerStatus}`,
    link: '/seller',
  });
}
    res.json({ user });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.createStaff = async (req, res) => {
  try {
    const { name, email, password, role, phone } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email and password are required' });
    }
    if (!['delivery', 'admin'].includes(role)) {
      return res.status(400).json({ message: 'Role must be delivery or admin' });
    }
    if (await User.findOne({ email })) {
      return res.status(409).json({ message: 'Email already registered' });
    }
    const user = await User.create({ name, email, password, role, phone });
    res.status(201).json({
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.allOrders = async (req, res) => {
  try {
    const filter = {};
    if (req.query.status) filter.status = req.query.status;
    const orders = await Order.find(filter)
      .populate('customer', 'name email')
      .sort('-createdAt')
      .limit(100);
    res.json({ orders });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};