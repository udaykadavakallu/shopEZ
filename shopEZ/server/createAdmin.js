require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  const email = 'admin@shopez.com';
  if (await User.findOne({ email })) {
    console.log('Admin already exists');
  } else {
    await User.create({ name: 'Admin', email, password: 'admin123', role: 'admin' });
    console.log('Admin created: admin@shopez.com / admin123');
  }
  await mongoose.disconnect();
})();