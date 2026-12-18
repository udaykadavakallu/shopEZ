const mongoose = require('mongoose');

module.exports = mongoose.model(
  'Payout',
  new mongoose.Schema(
    {
      seller: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
      amount: { type: Number, required: true },
      entryCount: Number,
      reference: String,
      paidBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    },
    { timestamps: true }
  )
);