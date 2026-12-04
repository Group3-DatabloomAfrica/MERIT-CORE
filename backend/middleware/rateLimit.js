// Memory-efficient in-memory rate limiter with periodic cleanup.
const buckets = new Map();

// Cleanup expired buckets every 10 minutes to prevent memory leaks
setInterval(() => {
  const now = Date.now();
  for (const [key, bucket] of buckets.entries()) {
    if (now - bucket.start > 30 * 60 * 1000) {
      buckets.delete(key);
    }
  }
}, 10 * 60 * 1000);

function rateLimit({ windowMs = 15 * 60 * 1000, max = 30 } = {}) {
  return (req, res, next) => {
    const clientIp = req.ip || req.headers["x-forwarded-for"] || req.connection?.remoteAddress || "unknown";
    const key = `${clientIp}:${req.baseUrl || ""}${req.path || ""}`;
    const now = Date.now();

    let bucket = buckets.get(key);
    if (!bucket || now - bucket.start > windowMs) {
      bucket = { start: now, count: 0 };
      buckets.set(key, bucket);
    }

    bucket.count += 1;

    // Set rate limit headers
    res.setHeader("X-RateLimit-Limit", max);
    res.setHeader("X-RateLimit-Remaining", Math.max(0, max - bucket.count));

    if (bucket.count > max) {
      return res.status(429).json({
        success: false,
        message: "Too many requests. Please try again later."
      });
    }

    next();
  };
}

module.exports = rateLimit;
