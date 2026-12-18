const Notification = require('../models/Notification');

// Never throws: a failed notification must not break an order.
module.exports = async function notify(userIds, { message, link }) {
  try {
    const ids = [...new Set([].concat(userIds).map(String))];
    if (ids.length === 0) return;
    await Notification.insertMany(ids.map((user) => ({ user, message, link })));
  } catch (err) {
    console.error('Notification failed:', err.message);
  }
};