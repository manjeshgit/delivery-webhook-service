const fetch = require('node-fetch');
const db = require('../db/connection');

const SLACK_WEBHOOK_URL = process.env.SLACK_WEBHOOK_URL;

async function sendSlackAlert({ delivery_id, status, previous_status }) {
  const message = {
    text: `Delivery Failed`,
    blocks: [
      {
        type: "section",
        text: {
          type: "mrkdwn",
          text: `*Delivery ID:* ${delivery_id}\n*Status:* ${status}\n*Previous Status:* ${previous_status}`
        }
      }
    ]
  };

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 3000);

    await fetch(SLACK_WEBHOOK_URL, {
      method: 'POST',
      body: JSON.stringify(message),
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal
    });

    clearTimeout(timeout);

  } catch (err) {
    // Persist failure for debugging / retry visibility
    await db.query(`
      INSERT INTO failed_notifications 
      (delivery_id, client_id, attempted_at, failure_reason)
      VALUES (?, ?, NOW(), ?)
    `, [delivery_id, 'SLACK', err.message]);

    throw err; // Let queue retry
  }
}

module.exports = { sendSlackAlert };