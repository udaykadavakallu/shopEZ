const mongoose = require('mongoose');

module.exports = mongoose.model(
  'StockLog',
  new mongoose.Schema(
    {
      product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
      change: { type: Number, required: true },
      reason: {
        type: String,
        enum: ['restock', 'sale', 'return', 'adjustment', 'cancellation'],
        required: true,
      },
      balanceAfter: Number,
      order: { type: mongoose.Schema.Types.ObjectId, ref: 'Order' },
      performedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    },
    { timestamps: true }
  )
);