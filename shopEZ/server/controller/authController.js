const User = require('../models/User');
const { signToken } = require('../utils/token');

const publicUser = (u) => ({
  id: u._id, name: u.name, email: u.email, role: u.role,
  storeName: u.storeName, sellerStatus: u.sellerStatus,
});

exports.register = async (req, res) => {
  try {
    const { name, email, password, phone, role, storeName } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email and password are required' });
    }
    const safeRole = role === 'seller' ? 'seller' : 'customer';
    if (await User.findOne({ email })) {
      return res.status(409).json({ message: 'Email already registered' });
    }
    const user = await User.create({ name, email, password, phone, role: safeRole, storeName });
    res.status(201).json({ token: signToken(user), user: publicUser(user) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }
    if (!user.isActive) return res.status(403).json({ message: 'Account is deactivated' });
    res.json({ token: signToken(user), user: publicUser(user) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.me = (req, res) => res.json({ user: publicUser(req.user) });