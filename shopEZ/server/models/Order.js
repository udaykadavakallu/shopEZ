const mongoose = require('mongoose');

const itemSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  seller: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: String,
  price: { type: Number, required: true },
  quantity: { type: Number, required: true, min: 1 },
});

const orderSchema = new mongoose.Schema(
  {
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    items: [itemSchema],
    shippingAddress: {
      fullName: String,
      phone: String,
      line1: String,
      city: String,
      state: String,
      postalCode: String,
    },
    totalAmount: { type: Number, required: true },
    paymentMethod: { type: String, default: 'cod' },
    deliveryPartner: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
deliveryOtp: { type: String, select: false },
returnReason: String,
returnPartner: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
returnOtp: { type: String, select: false },
    status: {
      type: String,
      enum: [
        'placed', 'confirmed', 'packed', 'out_for_delivery', 'delivered',
        'cancelled', 'return_requested', 'return_approved', 'returned',
      ],
      default: 'placed',
    },
    statusHistory: [{ status: String, at: { type: Date, default: Date.now } }],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Order', orderSchema);