const Order = require('../models/Order');
const Product = require('../models/Product');
const StockLog = require('../models/StockLog');

const TZ = 'Asia/Kolkata';
const DAYS = 14;
const DAY_MS = 24 * 60 * 60 * 1000;

const dayKey = (d) => d.toLocaleDateString('en-CA', { timeZone: TZ });

const lastDays = () => {
  const out = [];
  for (let i = DAYS - 1; i >= 0; i--) out.push(dayKey(new Date(Date.now() - i * DAY_MS)));
  return out;
};

const amount = { $multiply: ['$items.price', '$items.quantity'] };

const buildReport = async (sellerId) => {
  const live = { status: { $nin: ['cancelled', 'returned'] } };
  const sellerStage = sellerId ? [{ $match: { 'items.seller': sellerId } }] : [];
  const since = new Date(Date.now() - (DAYS + 1) * DAY_MS);

  const [dailyAgg, topProducts, byStatus, totalsAgg, lowStock] = await Promise.all([
    Order.aggregate([
      { $match: { ...live, createdAt: { $gte: since } } },
      { $unwind: '$items' },
      ...sellerStage,
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt', timezone: TZ } },
          revenue: { $sum: amount },
          orders: { $addToSet: '$_id' },
        },
      },
    ]),
    Order.aggregate([
      { $match: live },
      { $unwind: '$items' },
      ...sellerStage,
      {
        $group: {
          _id: '$items.product',
          name: { $first: '$items.name' },
          units: { $sum: '$items.quantity' },
          revenue: { $sum: amount },
        },
      },
      { $sort: { units: -1 } },
      { $limit: 5 },
    ]),
    Order.aggregate([
      ...(sellerId ? [{ $match: { 'items.seller': sellerId } }] : []),
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    Order.aggregate([
      { $match: live },
      { $unwind: '$items' },
      ...sellerStage,
      {
        $group: {
          _id: null,
          revenue: { $sum: amount },
          units: { $sum: '$items.quantity' },
          orders: { $addToSet: '$_id' },
        },
      },
    ]),
    Product.find({
      ...(sellerId ? { seller: sellerId } : {}),
      isActive: true,
      $expr: { $lte: ['$stock', '$reorderPoint'] },
    })
      .select('name sku stock reorderPoint')
      .sort('stock')
      .limit(10),
  ]);

  const byDay = Object.fromEntries(dailyAgg.map((d) => [d._id, d]));
  const t = totalsAgg[0];

  return {
    totals: {
      revenue: t?.revenue || 0,
      units: t?.units || 0,
      orders: t?.orders.length || 0,
    },
    daily: lastDays().map((day) => ({
      day,
      label: day.slice(5),
      revenue: byDay[day]?.revenue || 0,
      orders: byDay[day]?.orders.length || 0,
    })),
    topProducts,
    byStatus: byStatus.map((s) => ({ status: s._id, count: s.count })),
    lowStock,
  };
};

exports.sellerReport = async (req, res) => {
  try {
    res.json(await buildReport(req.user._id));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.adminReport = async (req, res) => {
  try {
    res.json(await buildReport(null));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.stockLogs = async (req, res) => {
  try {
    const filter = {};
    if (req.user.role === 'seller') {
      const ids = await Product.find({ seller: req.user._id }).distinct('_id');
      filter.product = { $in: ids };
    }
    const logs = await StockLog.find(filter)
      .populate('product', 'name sku')
      .populate('performedBy', 'name role')
      .sort('-createdAt')
      .limit(100);
    res.json({ logs });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};