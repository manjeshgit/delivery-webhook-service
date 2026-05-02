const { Worker } = require('bullmq');
const db = require('../db/connection');
const { notifyClient } = require('../services/notificationService');
const { sendSlackAlert } = require('../services/slackService');

// IMPORTANT:
// Using DB-level unique constraint ensures idempotency
// across multiple instances and concurrent requests.
new Worker('deliveryQueue', async job => {
  const { delivery_id, status, timestamp } = job.data;

  const result = await db.query(`
    INSERT INTO delivery_events (delivery_id, status)
    VALUES (?, ?)
    ON DUPLICATE KEY UPDATE ignored=1
  `, [delivery_id, status]);

  if (result.affectedRows === 0) return;

  const [rows] = await db.query(
    'SELECT status FROM deliveries WHERE delivery_id=?',
    [delivery_id]
  );

  const previous_status = rows?.[0]?.status;

  await db.query(`
    UPDATE deliveries SET status=?, updated_at=?
    WHERE delivery_id=?
  `, [status, timestamp, delivery_id]);

  await db.redis.publish('delivery_updates', JSON.stringify(job.data));

  await notifyClient(delivery_id, status);

  if (previous_status !== 'failed' && status === 'failed') {
    await sendSlackAlert({ delivery_id, status, previous_status });
  }
});