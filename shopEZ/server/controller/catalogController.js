const Product = require('../models/Product');
const Category = require('../models/Category');
const Setting = require('../models/Setting');

exports.listProducts = async (req, res) => {
  try {
    const { search, category, minPrice, maxPrice, sort, page = 1, limit = 12 } = req.query;
    const filter = { isActive: true };
    if (search) filter.name = { $regex: search, $options: 'i' };
    if (category) filter.category = category;
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }
    const sortMap = {
      price_asc: { price: 1 },
      price_desc: { price: -1 },
      newest: { createdAt: -1 },
    };
    const skip = (Number(page) - 1) * Number(limit);
    const [products, total] = await Promise.all([
      Product.find(filter)
        .populate('category', 'name')
        .sort(sortMap[sort] || { createdAt: -1 })
        .skip(skip)
        .limit(Number(limit)),
      Product.countDocuments(filter),
    ]);
    res.json({ products, total, page: Number(page), pages: Math.ceil(total / Number(limit)) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};



exports.createProduct = async (req, res) => {
  try {
    if (req.user.role === 'seller') {
  const settings = await Setting.get();
  if (settings.requireSellerApproval && req.user.sellerStatus !== 'approved') {
    return res.status(403).json({ message: 'Your seller account is waiting for admin approval' });
  }
}
    const { name, description, image, category, price, sku, stock, reorderPoint } = req.body;
    if (!name || !category || price == null || !sku) {
      return res.status(400).json({ message: 'Name, category, price and SKU are required' });
    }
    const product = await Product.create({
      name, description, image, category, price, sku, stock, reorderPoint,
      seller: req.user._id,
    });
    res.status(201).json({ product });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
exports.getProduct = async (req, res) => {
  try {
    const product = await Product.findOne({ _id: req.params.id, isActive: true })
      .populate('category', 'name')
      .populate('seller', 'storeName name');
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.json({ product });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    const isOwner = product.seller.equals(req.user._id);
    if (!isOwner && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not your product' });
    }

    const { name, description, image, category, price, reorderPoint, isActive } = req.body;

    if (name !== undefined) {
      if (!String(name).trim()) return res.status(400).json({ message: 'Name cannot be empty' });
      product.name = String(name).trim();
    }
    if (description !== undefined) product.description = description;
    if (image !== undefined) product.image = image;
    if (category !== undefined) {
      if (!(await Category.exists({ _id: category, isActive: true }))) {
        return res.status(400).json({ message: 'Category not found' });
      }
      product.category = category;
    }
    if (price !== undefined) {
      const n = Number(price);
      if (!Number.isFinite(n) || n < 0) {
        return res.status(400).json({ message: 'Price must be 0 or more' });
      }
      product.price = n;
    }
    if (reorderPoint !== undefined) {
      const n = Number(reorderPoint);
      if (!Number.isInteger(n) || n < 0) {
        return res.status(400).json({ message: 'Reorder point must be a whole number' });
      }
      product.reorderPoint = n;
    }
    if (typeof isActive === 'boolean') product.isActive = isActive;

    await product.save();
    res.json({ product });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.listCategories = async (req, res) => {
  try {
    const categories = await Category.find({ isActive: true }).sort('name');
    res.json({ categories });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.createCategory = async (req, res) => {
  try {
    const { name, description } = req.body;
    if (!name) return res.status(400).json({ message: 'Category name is required' });
    const category = await Category.create({ name, description });
    res.status(201).json({ category });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};