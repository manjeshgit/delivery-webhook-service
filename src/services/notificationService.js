const fetch = require('node-fetch');

async function notifyClient(delivery_id, status) {
  try {
    await fetch('CLIENT_WEBHOOK_URL', {
      method: 'POST',
      body: JSON.stringify({ delivery_id, status }),
      timeout: 3000
    });
  } catch (err) {
    throw err; // BullMQ retry handles it
  }
}

module.exports = { notifyClient };