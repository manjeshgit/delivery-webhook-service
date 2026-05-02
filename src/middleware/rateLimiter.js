const redis = require('../db/connection').redis;

module.exports = async (req, res, next) => {
  const key = `rate:${req.headers['x-courier-id']}`;
  const count = await redis.incr(key);

  if (count === 1) await redis.expire(key, 60);

  if (count > 100) {
    return res.status(429).set('Retry-After', 60).send();
  }

  next();
};