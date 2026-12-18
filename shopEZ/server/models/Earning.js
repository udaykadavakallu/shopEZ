const mongoose = require('mongoose');

const earningSchema = new mongoose.Schema(
  {
    seller: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    order: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true },
    kind: { type: String, enum: ['sale', 'return'], required: true },
    gross: { type: Number, required: true },
    commissionRate: { type: Number, required: true },
    commission: { type: Number, required: true },
    net: { type: Number, required: true },
    status: { type: String, enum: ['available', 'paid'], default: 'available' },
    payout: { type: mongoose.Schema.Types.ObjectId, ref: 'Payout' },
  },
  { timestamps: true }
);

// One sale entry and at most one return entry per order and seller
earningSchema.index({ order: 1, seller: 1, kind: 1 }, { unique: true });

module.exports = mongoose.model('Earning', earningSchema);