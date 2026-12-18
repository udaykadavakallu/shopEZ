const Setting = require('../models/Setting');
const Banner = require('../models/Banner');
const Category = require('../models/Category');
const Product = require('../models/Product');

const isWebUrl = (v) => /^https?:\/\//i.test(v);
const isLink = (v) => /^(\/|https?:\/\/)/i.test(v);

// ---------- public ----------

exports.publicSite = async (req, res) => {
  try {
    const [s, banners] = await Promise.all([
      Setting.get(),
      Banner.find({ isActive: true }).sort('position createdAt'),
    ]);
    res.json({
      settings: { storeName: s.storeName, tagline: s.tagline, announcement: s.announcement },
      banners,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ---------- settings ----------

exports.getSettings = async (req, res) => {
  try {
    res.json({ settings: await Setting.get() });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateSettings = async (req, res) => {
  try {
    const { storeName, tagline, announcement, commissionRate, requireSellerApproval } = req.body;
    const update = {};
    if (storeName !== undefined) {
      const v = String(storeName).trim();
      if (!v) return res.status(400).json({ message: 'Store name cannot be empty' });
      update.storeName = v;
    }
    if (tagline !== undefined) update.tagline = String(tagline).trim();
    if (announcement !== undefined) update.announcement = String(announcement).trim();
    if (commissionRate !== undefined) {
      const n = Number(commissionRate);
      if (!Number.isFinite(n) || n < 0 || n > 100) {
        return res.status(400).json({ message: 'Commission must be between 0 and 100' });
      }
      update.commissionRate = n;
    }
    if (typeof requireSellerApproval === 'boolean') {
      update.requireSellerApproval = requireSellerApproval;
    }
    await Setting.get();
    const settings = await Setting.findOneAndUpdate({ key: 'site' }, update, { new: true });
    res.json({ settings });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ---------- banners ----------

const readBanner = (body, partial) => {
  const data = {};
  if (body.title !== undefined) {
    const t = String(body.title).trim();
    if (!t) return { error: 'Title is required' };
    data.title = t;
  } else if (!partial) {
    return { error: 'Title is required' };
  }
  if (body.subtitle !== undefined) data.subtitle = String(body.subtitle).trim();
  if (body.image !== undefined) {
    const v = String(body.image).trim();
    if (v && !isWebUrl(v)) {
      return { error: 'Image must be a web address starting with http:// or https://' };
    }
    data.image = v;
  }
  if (body.link !== undefined) {
    const v = String(body.link).trim();
    if (v && !isLink(v)) return { error: 'Link must start with / or http(s)://' };
    data.link = v;
  }
  if (body.position !== undefined) {
    const n = Number(body.position);
    if (!Number.isInteger(n)) return { error: 'Position must be a whole number' };
    data.position = n;
  }
  if (typeof body.isActive === 'boolean') data.isActive = body.isActive;
  return { data };
};

exports.listBanners = async (req, res) => {
  try {
    const banners = await Banner.find().sort('position createdAt');
    res.json({ banners });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.createBanner = async (req, res) => {
  try {
    const { data, error } = readBanner(req.body, false);
    if (error) return res.status(400).json({ message: error });
    if (data.position === undefined) data.position = await Banner.countDocuments();
    const banner = await Banner.create(data);
    res.status(201).json({ banner });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateBanner = async (req, res) => {
  try {
    const { data, error } = readBanner(req.body, true);
    if (error) return res.status(400).json({ message: error });
    const banner = await Banner.findByIdAndUpdate(req.params.id, data, { new: true });
    if (!banner) return res.status(404).json({ message: 'Banner not found' });
    res.json({ banner });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.deleteBanner = async (req, res) => {
  try {
    const banner = await Banner.findByIdAndDelete(req.params.id);
    if (!banner) return res.status(404).json({ message: 'Banner not found' });
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ---------- categories ----------

exports.adminCategories = async (req, res) => {
  try {
    const [categories, counts] = await Promise.all([
      Category.find().sort('name'),
      Product.aggregate([{ $group: { _id: '$category', count: { $sum: 1 } } }]),
    ]);
    const byId = Object.fromEntries(counts.map((c) => [String(c._id), c.count]));
    res.json({
      categories: categories.map((c) => ({
        ...c.toObject(),
        productCount: byId[String(c._id)] || 0,
      })),
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateCategory = async (req, res) => {
  try {
    const update = {};
    if (req.body.name !== undefined) {
      const n = String(req.body.name).trim();
      if (!n) return res.status(400).json({ message: 'Name cannot be empty' });
      update.name = n;
    }
    if (req.body.description !== undefined) {
      update.description = String(req.body.description).trim();
    }
    if (typeof req.body.isActive === 'boolean') update.isActive = req.body.isActive;
    const category = await Category.findByIdAndUpdate(req.params.id, update, { new: true });
    if (!category) return res.status(404).json({ message: 'Category not found' });
    res.json({ category });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ message: 'A category with that name already exists' });
    }
    res.status(500).json({ message: err.message });
  }
};

exports.deleteCategory = async (req, res) => {
  try {
    if (await Product.exists({ category: req.params.id })) {
      return res
        .status(400)
        .json({ message: 'This category has products. Deactivate it instead.' });
    }
    const category = await Category.findByIdAndDelete(req.params.id);
    if (!category) return res.status(404).json({ message: 'Category not found' });
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};