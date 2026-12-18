const mongoose = require('mongoose');

const settingSchema = new mongoose.Schema(
  {
    key: { type: String, default: 'site', unique: true },
    storeName: { type: String, default: 'ShopEZ' },
    tagline: { type: String, default: '' },
    announcement: { type: String, default: '' },
    commissionRate: { type: Number, default: 10, min: 0, max: 100 },
    requireSellerApproval: { type: Boolean, default: true },
  },
  { timestamps: true }
);

// There is only one settings record; create it the first time it is needed
settingSchema.statics.get = function () {
  return this.findOneAndUpdate(
    { key: 'site' },
    { $setOnInsert: { key: 'site' } },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
};

module.exports = mongoose.model('Setting', settingSchema);