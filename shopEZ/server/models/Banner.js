const mongoose = require('mongoose');

module.exports = mongoose.model(
  'Banner',
  new mongoose.Schema(
    {
      title: { type: String, required: true, trim: true },
      subtitle: String,
      image: String,
      link: String,
      position: { type: Number, default: 0 },
      isActive: { type: Boolean, default: true },
    },
    { timestamps: true }
  )
);