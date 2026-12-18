const mongoose = require('mongoose');
const Earning = require('../models/Earning');
const Payout = require('../models/Payout');
const User = require('../models/User');
const notify = require('../utils/notify');

const round2 = (n) => Math.round(n * 100) / 100;

exports.sellerEarnings = async (req, res) => {
  try {
    const [entries, payouts, agg] = await Promise.all([
      Earning.find({ seller: req.user._id }).sort('-createdAt').limit(50),
      Payout.find({ seller: req.user._id }).sort('-createdAt').limit(20),
      Earning.aggregate([
        { $match: { seller: req.user._id } },
        {
          $group: {
            _id: '$status',
            net: { $sum: '$net' },
            gross: { $sum: '$gross' },
            commission: { $sum: '$commission' },
          },
        },
      ]),
    ]);
    const by = Object.fromEntries(agg.map((a) => [a._id, a]));
    const both = (k) => round2((by.available?.[k] || 0) + (by.paid?.[k] || 0));
    res.json({
      available: round2(by.available?.net || 0),
      paid: round2(by.paid?.net || 0),
      gross: both('gross'),
      commission: both('commission'),
      entries,
      payouts,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.adminEarnings = async (req, res) => {
  try {
    const [rows, payouts] = await Promise.all([
      Earning.aggregate([
        {
          $group: {
            _id: { seller: '$seller', status: '$status' },
            net: { $sum: '$net' },
            gross: { $sum: '$gross' },
            commission: { $sum: '$commission' },
          },
        },
      ]),
      Payout.find().populate('seller', 'name storeName').sort('-createdAt').limit(50),
    ]);

    const bySeller = {};
    for (const r of rows) {
      const id = String(r._id.seller);
      if (!bySeller[id]) {
        bySeller[id] = { sellerId: id, available: 0, paid: 0, gross: 0, commission: 0 };
      }
      bySeller[id][r._id.status] += r.net;
      bySeller[id].gross += r.gross;
      bySeller[id].commission += r.commission;
    }

    const users = await User.find({ _id: { $in: Object.keys(bySeller) } }).select('name storeName');
    const names = Object.fromEntries(users.map((u) => [String(u._id), u]));

    const sellers = Object.values(bySeller)
      .map((s) => ({
        ...s,
        available: round2(s.available),
        paid: round2(s.paid),
        gross: round2(s.gross),
        commission: round2(s.commission),
        name: names[s.sellerId]?.name,
        storeName: names[s.sellerId]?.storeName,
      }))
      .sort((a, b) => b.available - a.available);

    res.json({
      sellers,
      totals: {
        commission: round2(sellers.reduce((t, s) => t + s.commission, 0)),
        owed: round2(sellers.reduce((t, s) => t + s.available, 0)),
        paid: round2(sellers.reduce((t, s) => t + s.paid, 0)),
      },
      payouts,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.createPayout = async (req, res) => {
  const payoutId = new mongoose.Types.ObjectId();
  let claimed = false;
  try {
    const { sellerId } = req.body;
    const reference = String(req.body.reference || '').trim().slice(0, 100);
    if (!mongoose.isValidObjectId(sellerId)) {
      return res.status(400).json({ message: 'Choose a seller' });
    }
    const seller = await User.findOne({ _id: sellerId, role: 'seller' });
    if (!seller) return res.status(404).json({ message: 'Seller not found' });

    // Claim every available entry in one step, so a double click cannot pay twice
    const claim = await Earning.updateMany(
      { seller: seller._id, status: 'available' },
      { status: 'paid', payout: payoutId }
    );
    if (claim.modifiedCount === 0) {
      return res.status(400).json({ message: 'Nothing to pay out for this seller' });
    }
    claimed = true;

    const entries = await Earning.find({ payout: payoutId });
    const amount = round2(entries.reduce((t, e) => t + e.net, 0));
    if (amount <= 0) {
      await Earning.updateMany(
        { payout: payoutId },
        { status: 'available', $unset: { payout: 1 } }
      );
      claimed = false;
      return res
        .status(400)
        .json({ message: 'The balance is zero or negative, so there is nothing to pay out yet' });
    }

    const payout = await Payout.create({
      _id: payoutId,
      seller: seller._id,
      amount,
      entryCount: entries.length,
      reference,
      paidBy: req.user._id,
    });
    claimed = false;

    await notify(seller._id, {
      message: `A payout of ₹${amount} was recorded for you`,
      link: '/seller/earnings',
    });
    res.status(201).json({ payout });
  } catch (err) {
    if (claimed) {
      await Earning.updateMany(
        { payout: payoutId },
        { status: 'available', $unset: { payout: 1 } }
      ).catch(() => {});
    }
    res.status(500).json({ message: err.message });
  }
};