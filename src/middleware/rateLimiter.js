const rateLimit = require('express-rate-limit');

const createLimiter = (windowMinutes, max, message) =>
  rateLimit({
    windowMs: windowMinutes * 60 * 1000,
    max,
    message: { error: message },
    standardHeaders: true,
    legacyHeaders: false,
    // Trust proxy to get real IP address (important for Render/Vercel)
    trustProxy: true,
    // Skip rate limiting for failed requests (only count successful ones)
    skipFailedRequests: true,
    // Add handler to log when rate limit is hit
    handler: (req, res) => {
      console.log(`⚠️ Rate limit exceeded for IP: ${req.ip}`);
      res.status(429).json({ error: message });
    },
    // Log each request
    onLimitReached: (req, res, options) => {
      console.log(`🚫 Rate limit reached for IP: ${req.ip}`);
    },
  });

const signupLimiter = createLimiter(
  60,
  50, // Increased from 10 to 50
  'Too many signup attempts from this IP. Please try again after 1 hour.'
);

const loginLimiter = createLimiter(
  15,
  50, // Increased from 20 to 50
  'Too many login attempts from this IP. Please try again after 15 minutes.'
);

const otpLimiter = createLimiter(
  15,
  50, // Increased from 10 to 50
  'Too many OTP requests from this IP. Please try again after 15 minutes.'
);

module.exports = { signupLimiter, loginLimiter, otpLimiter };
