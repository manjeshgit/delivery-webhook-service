const express = require('express');
const webhookController = require('./controllers/webhookController');
const signatureMiddleware = require('./middleware/signatureMiddleware');
const rateLimiter = require('./middleware/rateLimiter');
const db = require('./db/connection');

const app = express();
app.use(express.json());

app.post(
  '/webhook/delivery',
  rateLimiter,
  signatureMiddleware,
  webhookController.handleDeliveryWebhook
);

// Health endpoint (DB + Redis)
app.get('/health', async (req, res) => {
  const health = {
    status: 'ok',
    db: 'unknown',
    redis: 'unknown'
  };

  try {
    await db.query('SELECT 1');
    health.db = 'up';
  } catch {
    health.db = 'down';
    health.status = 'degraded';
  }

  try {
    await db.redis.ping();
    health.redis = 'up';
  } catch {
    health.redis = 'down';
    health.status = 'degraded';
  }

  res.json(health);
});

module.exports = app;