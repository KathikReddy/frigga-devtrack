function createRateLimit({ windowMs, max }) {
  const clients = new Map();

  return function rateLimit(req, res, next) {
    const now = Date.now();
    const key = req.ip || req.socket.remoteAddress || 'unknown';
    let record = clients.get(key);

    if (!record || record.resetAt <= now) {
      record = { count: 0, resetAt: now + windowMs };
      clients.set(key, record);
    }

    record.count += 1;
    if (clients.size > 10000) {
      for (const [clientKey, clientRecord] of clients) {
        if (clientRecord.resetAt <= now) clients.delete(clientKey);
      }
    }

    res.set('RateLimit-Limit', String(max));
    res.set('RateLimit-Remaining', String(Math.max(0, max - record.count)));
    res.set('RateLimit-Reset', String(Math.ceil(record.resetAt / 1000)));

    if (record.count > max) {
      res.set('Retry-After', String(Math.max(1, Math.ceil((record.resetAt - now) / 1000))));
      return res.status(429).json({ error: { message: 'Too many authentication attempts.' } });
    }

    return next();
  };
}

function createAuthRateLimit() {
  const windowMs = Number.parseInt(process.env.AUTH_RATE_LIMIT_WINDOW_MS || '900000', 10);
  const max = Number.parseInt(process.env.AUTH_RATE_LIMIT_MAX || '10', 10);
  return createRateLimit({ windowMs, max });
}

module.exports = { createAuthRateLimit, createRateLimit };
