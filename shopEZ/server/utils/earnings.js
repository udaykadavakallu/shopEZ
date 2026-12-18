const Earning = require('../models/Earning');
const Setting = require('../models/Setting');

const round2 = (n) => Math.round(n * 100) / 100;

const ignoreDuplicate = (err) => {
  if (err.code !== 11000) throw err;
};

// Credit each seller for a delivered order. Safe to call twice for the same order.
exports.recordSale = async (order) => {
  try {
    const { commissionRate } = await Setting.get();
    const bySeller = {};
    for (const it of order.items) {
      const id = String(it.seller);
      bySeller[id] = (bySeller[id] || 0) + it.price * it.quantity;
    }
    for (const [seller, amount] of Object.entries(bySeller)) {
      const gross = round2(amount);
      const commission = round2((gross * commissionRate) / 100);
      await Earning.create({
        seller,
        order: order._id,
        kind: 'sale',
        gross,
        commissionRate,
        commission,
        net: round2(gross - commission),
      }).catch(ignoreDuplicate);
    }
  } catch (err) {
    console.error('Could not record earnings:', err.message);
  }
};

// Take back what the seller earned when a returned order is collected
exports.recordReturn = async (order) => {
  try {
    const sales = await Earning.find({ order: order._id, kind: 'sale' });
    for (const s of sales) {
      await Earning.create({
        seller: s.seller,
        order: order._id,
        kind: 'return',
        gross: -s.gross,
        commissionRate: s.commissionRate,
        commission: -s.commission,
        net: -s.net,
      }).catch(ignoreDuplicate);
    }
  } catch (err) {
    console.error('Could not record return adjustment:', err.message);
  }
};