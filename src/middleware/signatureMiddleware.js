const crypto = require('crypto');

module.exports = (req, res, next) => {
  const signature = req.headers['x-signature'];
  const payload = JSON.stringify(req.body);

  const hmac = crypto.createHmac('sha256', process.env.COURIER_SECRET);
  const digest = hmac.update(payload).digest('hex');

  if (!signature || !crypto.timingSafeEqual(Buffer.from(digest), Buffer.from(signature))) {
    return res.status(401).json({ error: 'INVALID_SIGNATURE' });
  }

  next();
};