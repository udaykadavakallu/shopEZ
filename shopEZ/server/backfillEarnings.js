require('dotenv').config();
const mongoose = require('mongoose');
const Order = require('./models/Order');
const { recordSale, recordReturn } = require('./utils/earnings');

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  const orders = await Order.find({ 'statusHistory.status': 'delivered' });
  for (const o of orders) {
    await recordSale(o);
    if (o.status === 'returned') await recordReturn(o);
  }
  console.log(`Checked ${orders.length} delivered order(s). Earnings are up to date.`);
  await mongoose.disconnect();
})();