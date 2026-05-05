const { Router } = require("express");
const controller = require("./auth.controller");
const { protect } = require("../../middleware/authMiddleware");
const {
  signupLimiter,
  loginLimiter,
  otpLimiter,
} = require("../../middleware/rateLimiter");

const router = Router();

// Public routes
router.post("/signup", signupLimiter, controller.signup);
router.post("/verify-otp", otpLimiter, controller.verifyOtp);
router.post("/login", loginLimiter, controller.login);
router.post("/send-login-otp", otpLimiter, controller.sendLoginOtp);
router.post("/verify-login-otp", otpLimiter, controller.verifyLoginOtp);
router.post("/resend-otp", otpLimiter, controller.resendOtp);
router.post("/send-password-reset-otp", otpLimiter, controller.sendPasswordResetOtp);
router.post("/reset-password", otpLimiter, controller.resetPassword);

// Protected route
router.get("/me", protect, controller.getMe);

module.exports = router;
