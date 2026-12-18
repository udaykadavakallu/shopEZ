const Product = require('../models/Product');
const StockLog = require('../models/StockLog');

exports.myInventory = async (req, res) => {
  try {
    const products = await Product.find({ seller: req.user._id })
      .populate('category', 'name')
      .sort('name');
    res.json({ products });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.restock = async (req, res) => {
  try {
    const qty = Number(req.body.quantity);
    if (!Number.isInteger(qty) || qty < 1) {
      return res.status(400).json({ message: 'Enter a whole number of 1 or more' });
    }
    const filter = { _id: req.params.id };
    if (req.user.role !== 'admin') filter.seller = req.user._id;
    const product = await Product.findOneAndUpdate(filter, { $inc: { stock: qty } }, { new: true });
    if (!product) return res.status(404).json({ message: 'Product not found' });
    await StockLog.create({
      product: product._id,
      change: qty,
      reason: 'restock',
      balanceAfter: product.stock,
      performedBy: req.user._id,
    });
    res.json({ product });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};