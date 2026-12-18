const Order = require('../models/Order');
const Product = require('../models/Product');
const StockLog = require('../models/StockLog');
const notify = require('../utils/notify');

const httpError = (status, message) => Object.assign(new Error(message), { status });
const shortId = (o) => `#${String(o._id).slice(-6).toUpperCase()}`;
const sellerIds = (o) => [...new Set(o.items.map((i) => String(i.seller)))];

exports.createOrder = async (req, res) => {
  const reserved = [];
  try {
    const { items, shippingAddress, paymentMethod } = req.body;
    if (!Array.isArray(items) || items.length === 0) {
      throw httpError(400, 'Your cart is empty');
    }
    const a = shippingAddress || {};
    if (!a.fullName || !a.phone || !a.line1 || !a.city || !a.postalCode) {
      throw httpError(400, 'Please fill in the full delivery address');
    }

    const orderItems = [];
    for (const it of items) {
      const qty = Number(it.quantity);
      if (!it.productId || !Number.isInteger(qty) || qty < 1) {
        throw httpError(400, 'Invalid item in cart');
      }
      const product = await Product.findOneAndUpdate(
        { _id: it.productId, isActive: true, stock: { $gte: qty } },
        { $inc: { stock: -qty } },
        { new: true }
      );
      if (!product) {
        throw httpError(400, 'An item is out of stock or no longer available');
      }
      reserved.push({
        id: product._id,
        qty,
        balance: product.stock,
        reorderPoint: product.reorderPoint,
        seller: product.seller,
        name: product.name,
      });
      orderItems.push({
        product: product._id,
        seller: product.seller,
        name: product.name,
        price: product.price,
        quantity: qty,
      });
    }

    const totalAmount = orderItems.reduce((sum, i) => sum + i.price * i.quantity, 0);
    const order = await Order.create({
      customer: req.user._id,
      items: orderItems,
      shippingAddress: a,
      totalAmount,
      paymentMethod: paymentMethod || 'cod',
      statusHistory: [{ status: 'placed' }],
    });

    await StockLog.insertMany(
      reserved.map((r) => ({
        product: r.id,
        change: -r.qty,
        reason: 'sale',
        balanceAfter: r.balance,
        order: order._id,
        performedBy: req.user._id,
      }))
    );

    await notify(req.user._id, { message: `Your order ${shortId(order)} has been placed`, link: '/orders' });
    await notify(sellerIds(order), { message: `New order ${shortId(order)} received`, link: '/seller/orders' });
    for (const r of reserved) {
      if (r.balance <= r.reorderPoint) {
        await notify(r.seller, {
          message: `Low stock: ${r.name} has ${r.balance} left`,
          link: '/seller/inventory',
        });
      }
    }

    res.status(201).json({ order });
  } catch (err) {
    for (const r of reserved) {
      await Product.updateOne({ _id: r.id }, { $inc: { stock: r.qty } });
    }
    res.status(err.status || 500).json({ message: err.message });
  }
};

exports.myOrders = async (req, res) => {
  try {
    const orders = await Order.find({ customer: req.user._id })
      .select('+deliveryOtp +returnOtp')
      .sort('-createdAt');
    const result = orders.map((o) => {
      const obj = o.toObject();
      if (obj.status !== 'out_for_delivery') delete obj.deliveryOtp;
      if (!(obj.status === 'return_approved' && obj.returnPartner)) delete obj.returnOtp;
      return obj;
    });
    res.json({ orders: result });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });
    if (!order.customer.equals(req.user._id) && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not your order' });
    }
    res.json({ order });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.sellerOrders = async (req, res) => {
  try {
    const orders = await Order.find({ 'items.seller': req.user._id })
      .populate('customer', 'name email')
      .sort('-createdAt');
    const result = orders.map((o) => {
      const obj = o.toObject();
      obj.items = obj.items.filter((i) => i.seller.equals(req.user._id));
      obj.sellerTotal = obj.items.reduce((s, i) => s + i.price * i.quantity, 0);
      return obj;
    });
    res.json({ orders: result });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const nextStatus = { placed: 'confirmed', confirmed: 'packed' };

exports.updateStatus = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });
    const mine = order.items.some((i) => i.seller.equals(req.user._id));
    if (!mine && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not your order' });
    }
    const { status } = req.body;
    if (nextStatus[order.status] !== status) {
      return res
        .status(400)
        .json({ message: `Cannot move order from ${order.status} to ${status}` });
    }
    order.status = status;
    order.statusHistory.push({ status });
    await order.save();
    await notify(order.customer, {
      message: `Your order ${shortId(order)} is now ${status}`,
      link: '/orders',
    });
    res.json({ order });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.cancelOrder = async (req, res) => {
  try {
    const order = await Order.findOneAndUpdate(
      { _id: req.params.id, customer: req.user._id, status: { $in: ['placed', 'confirmed'] } },
      { status: 'cancelled', $push: { statusHistory: { status: 'cancelled' } } },
      { new: true }
    );
    if (!order) {
      return res.status(400).json({ message: 'Order not found or can no longer be cancelled' });
    }
    for (const it of order.items) {
      const p = await Product.findByIdAndUpdate(
        it.product,
        { $inc: { stock: it.quantity } },
        { new: true }
      );
      if (p) {
        await StockLog.create({
          product: p._id,
          change: it.quantity,
          reason: 'cancellation',
          balanceAfter: p.stock,
          order: order._id,
          performedBy: req.user._id,
        });
      }
    }
    await notify(sellerIds(order), {
      message: `Order ${shortId(order)} was cancelled by the customer`,
      link: '/seller/orders',
    });
    res.json({ order });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.requestReturn = async (req, res) => {
  try {
    const reason = String(req.body.reason || '').trim();
    if (!reason) {
      return res.status(400).json({ message: 'Please tell us why you are returning this order' });
    }
    const order = await Order.findOne({
      _id: req.params.id,
      customer: req.user._id,
      status: 'delivered',
    });
    if (!order) {
      return res.status(400).json({ message: 'Only delivered orders can be returned' });
    }
    if (order.statusHistory.some((h) => h.status === 'return_rejected')) {
      return res.status(400).json({ message: 'A return was already declined for this order' });
    }
    const delivered = [...order.statusHistory].reverse().find((h) => h.status === 'delivered');
    const deliveredAt = new Date(delivered?.at || order.updatedAt).getTime();
    if (Date.now() - deliveredAt > 7 * 24 * 60 * 60 * 1000) {
      return res.status(400).json({ message: 'The 7-day return window has passed' });
    }
    const updated = await Order.findOneAndUpdate(
      { _id: order._id, status: 'delivered' },
      {
        status: 'return_requested',
        returnReason: reason,
        $push: { statusHistory: { status: 'return_requested' } },
      },
      { new: true }
    );
    if (!updated) return res.status(400).json({ message: 'Return could not be requested' });
    await notify(sellerIds(updated), {
      message: `Return requested for order ${shortId(updated)}`,
      link: '/seller/orders',
    });
    res.json({ order: updated });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.decideReturn = async (req, res) => {
  try {
    const { decision } = req.body;
    if (!['approve', 'reject'].includes(decision)) {
      return res.status(400).json({ message: 'Decision must be approve or reject' });
    }
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });
    const mine = order.items.some((i) => i.seller.equals(req.user._id));
    if (!mine && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not your order' });
    }
    const approved = decision === 'approve';
    const updated = await Order.findOneAndUpdate(
      { _id: order._id, status: 'return_requested' },
      {
        status: approved ? 'return_approved' : 'delivered',
        $push: { statusHistory: { status: approved ? 'return_approved' : 'return_rejected' } },
      },
      { new: true }
    );
    if (!updated) {
      return res.status(400).json({ message: 'No pending return request on this order' });
    }
    await notify(updated.customer, {
      message: approved
        ? `Your return for order ${shortId(updated)} was approved. A partner will pick it up.`
        : `Your return request for order ${shortId(updated)} was declined`,
      link: '/orders',
    });
    res.json({ order: updated });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};