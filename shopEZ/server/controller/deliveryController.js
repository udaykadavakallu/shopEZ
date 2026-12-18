const crypto = require('crypto');
const Order = require('../models/Order');
const Product = require('../models/Product');
const StockLog = require('../models/StockLog');
const notify = require('../utils/notify');
const { recordSale, recordReturn } = require('../utils/earnings');

const shortId = (o) => `#${String(o._id).slice(-6).toUpperCase()}`;
const sellerIds = (o) => [...new Set(o.items.map((i) => String(i.seller)))];

const clean = (order) => {
  const obj = order.toObject();
  delete obj.deliveryOtp;
  delete obj.returnOtp;
  return obj;
};

const newOtp = () => String(crypto.randomInt(100000, 1000000));

exports.available = async (req, res) => {
  try {
    const orders = await Order.find({ status: 'packed', deliveryPartner: null }).sort('createdAt');
    res.json({ orders });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.mine = async (req, res) => {
  try {
    const orders = await Order.find({
      $or: [{ deliveryPartner: req.user._id }, { returnPartner: req.user._id }],
    }).sort('-updatedAt');
    res.json({ orders });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.claim = async (req, res) => {
  try {
    const order = await Order.findOneAndUpdate(
      { _id: req.params.id, status: 'packed', deliveryPartner: null },
      {
        status: 'out_for_delivery',
        deliveryPartner: req.user._id,
        deliveryOtp: newOtp(),
        $push: { statusHistory: { status: 'out_for_delivery' } },
      },
      { new: true }
    );
    if (!order) {
      return res.status(400).json({ message: 'This order is no longer available' });
    }
    await notify(order.customer, {
      message: `Your order ${shortId(order)} is out for delivery. Your delivery code is on the My Orders page.`,
      link: '/orders',
    });
    res.json({ order: clean(order) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.complete = async (req, res) => {
  try {
    const order = await Order.findOne({
      _id: req.params.id,
      deliveryPartner: req.user._id,
      status: 'out_for_delivery',
    }).select('+deliveryOtp');
    if (!order) return res.status(404).json({ message: 'Delivery not found' });
    if (String(req.body.otp || '').trim() !== order.deliveryOtp) {
      return res.status(400).json({ message: 'Wrong verification code' });
    }
    order.status = 'delivered';
    order.statusHistory.push({ status: 'delivered' });
    order.deliveryOtp = undefined;
    await order.save();
    await recordSale(order);
    await notify(order.customer, {
      message: `Your order ${shortId(order)} was delivered`,
      link: '/orders',
    });
    res.json({ order: clean(order) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.availableReturns = async (req, res) => {
  try {
    const orders = await Order.find({ status: 'return_approved', returnPartner: null }).sort('updatedAt');
    res.json({ orders });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.claimReturn = async (req, res) => {
  try {
    const order = await Order.findOneAndUpdate(
      { _id: req.params.id, status: 'return_approved', returnPartner: null },
      { returnPartner: req.user._id, returnOtp: newOtp() },
      { new: true }
    );
    if (!order) {
      return res.status(400).json({ message: 'This return pickup is no longer available' });
    }
    await notify(order.customer, {
      message: `A partner is coming to pick up your return for order ${shortId(order)}. Your pickup code is on the My Orders page.`,
      link: '/orders',
    });
    res.json({ order: clean(order) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.completeReturn = async (req, res) => {
  try {
    const order = await Order.findOneAndUpdate(
      {
        _id: req.params.id,
        returnPartner: req.user._id,
        status: 'return_approved',
        returnOtp: String(req.body.otp || '').trim(),
      },
      {
        status: 'returned',
        $unset: { returnOtp: 1 },
        $push: { statusHistory: { status: 'returned' } },
      },
      { new: true }
    );
    if (!order) {
      return res.status(400).json({ message: 'Wrong verification code, or pickup not found' });
    }
    for (const it of order.items) {
      await recordReturn(order);
      const p = await Product.findByIdAndUpdate(
        it.product,
        { $inc: { stock: it.quantity } },
        { new: true }
      );
      if (p) {
        await StockLog.create({
          product: p._id,
          change: it.quantity,
          reason: 'return',
          balanceAfter: p.stock,
          order: order._id,
          performedBy: req.user._id,
        });
      }
    }
    await notify(order.customer, {
      message: `Your return for order ${shortId(order)} was collected`,
      link: '/orders',
    });
    await notify(sellerIds(order), {
      message: `Return received for order ${shortId(order)}. Stock was added back.`,
      link: '/seller/orders',
    });
    res.json({ order: clean(order) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};