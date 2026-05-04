const rateLimit = require('express-rate-limit');

const createLimiter = (windowMinutes, max, message) =>
  rateLimit({
    windowMs: windowMinutes * 60 * 1000,
    max,
    message: { error: message },
    standardHeaders: true,
    legacyHeaders: false,
  });

const signupLimiter = createLimiter(
  60,
  10,
  'Too many signup attempts from this IP. Please try again after 1 hour.'
);

const loginLimiter = createLimiter(
  15,
  20,
  'Too many login attempts from this IP. Please try again after 15 minutes.'
);

const otpLimiter = createLimiter(
  15,
  10,
  'Too many OTP requests from this IP. Please try again after 15 minutes.'
);

module.exports = { signupLimiter, loginLimiter, otpLimiter };
