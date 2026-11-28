const rateLimit = require('express-rate-limit');

const handler = (message) => (req, res) =>
  res.status(429).json({ success: false, error: { code: 'RATE_LIMITED', message } });

// Applies to every /api route.
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 200,
  standardHeaders: true,
  legacyHeaders: false,
  handler: handler('Too many requests. Please wait a few minutes and try again.'),
});

// Stricter limit for endpoints that call the (paid) AI provider.
const aiLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  limit: 40,
  standardHeaders: true,
  legacyHeaders: false,
  handler: handler('You have reached the AI request limit. Please wait a few minutes and try again.'),
});

module.exports = { apiLimiter, aiLimiter };
