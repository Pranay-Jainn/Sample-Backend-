const authService = require("./auth.service");

/**
 * Shared error handler — reads statusCode off the thrown Error,
 * falls back to 500 with the real message logged to the console.
 */
const handleError = (res, error, context = "") => {
  // Always log the real stack trace so you can see it in the terminal
  console.error(`[Auth Controller${context ? ` – ${context}` : ""}]`, error);

  const status = error.statusCode || 500;
  const body = { error: error.message || "Internal server error." };

  if (error.details) body.details = error.details;
  if (error.needsVerification) {
    body.needsVerification = true;
    body.email = error.email;
  }
  if (error.cooldownSeconds) body.cooldownSeconds = error.cooldownSeconds;

  return res.status(status).json(body);
};

// ─── POST /api/auth/signup ────────────────────────────────────────────────────
exports.signup = async (req, res) => {
  const { name, email, password, phone, isAdmin, adminSecret, adminType } = req.body;

  // Debug logging
  console.log('📥 Signup Request Body:', {
    name,
    email,
    password: password ? '***' : undefined,
    phone,
    isAdmin,
    adminSecret: adminSecret ? '***' : undefined,
    adminType,
  });

  if (!name || !email || !password) {
    return res
      .status(400)
      .json({ error: "Name, email, and password are required." });
  }

  try {
    const result = await authService.signup({ name, email, password, phone, isAdmin, adminSecret, adminType });
    return res.status(201).json({
      message:
        "Account created. Please verify your email with the OTP we sent.",
      email: result.email,
    });
  } catch (error) {
    return handleError(res, error, "signup");
  }
};

// ─── POST /api/auth/verify-otp ────────────────────────────────────────────────
exports.verifyOtp = async (req, res) => {
  const { email, otp } = req.body;

  if (!email || !otp) {
    return res.status(400).json({ error: "Email and OTP are required." });
  }

  try {
    const result = await authService.verifySignupOtp({ email, otp });
    return res.status(200).json({
      message: "Email verified successfully. Welcome to NexTix!",
      token: result.token,
      user: result.user,
    });
  } catch (error) {
    return handleError(res, error, "verifyOtp");
  }
};

// ─── POST /api/auth/login ─────────────────────────────────────────────────────
exports.login = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res
      .status(400)
      .json({ error: "Email and password are required." });
  }

  try {
    const result = await authService.loginWithPassword({ email, password });
    return res.status(200).json({
      message: "Login successful.",
      token: result.token,
      user: result.user,
    });
  } catch (error) {
    return handleError(res, error, "login");
  }
};

// ─── POST /api/auth/send-login-otp ───────────────────────────────────────────
exports.sendLoginOtp = async (req, res) => {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({ error: "Email is required." });
  }

  try {
    await authService.sendLoginOtp({ email });
    return res.status(200).json({ message: "OTP sent to your email." });
  } catch (error) {
    return handleError(res, error, "sendLoginOtp");
  }
};

// ─── POST /api/auth/verify-login-otp ─────────────────────────────────────────
exports.verifyLoginOtp = async (req, res) => {
  const { email, otp } = req.body;

  if (!email || !otp) {
    return res.status(400).json({ error: "Email and OTP are required." });
  }

  try {
    const result = await authService.verifyLoginOtp({ email, otp });
    return res.status(200).json({
      message: "Login successful.",
      token: result.token,
      user: result.user,
    });
  } catch (error) {
    return handleError(res, error, "verifyLoginOtp");
  }
};

// ─── POST /api/auth/resend-otp ────────────────────────────────────────────────
exports.resendOtp = async (req, res) => {
  const { email, type } = req.body;

  if (!email || !type) {
    return res
      .status(400)
      .json({ error: "Email and OTP type are required." });
  }

  try {
    await authService.resendOtp({ email, type });
    return res
      .status(200)
      .json({ message: "A new OTP has been sent to your email." });
  } catch (error) {
    return handleError(res, error, "resendOtp");
  }
};

// ─── POST /api/auth/send-password-reset-otp ───────────────────────────────────
exports.sendPasswordResetOtp = async (req, res) => {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({ error: "Email is required." });
  }

  try {
    await authService.sendPasswordResetOtp({ email });
    return res.status(200).json({ message: "Password reset OTP sent to your email." });
  } catch (error) {
    return handleError(res, error, "sendPasswordResetOtp");
  }
};

// ─── POST /api/auth/reset-password ────────────────────────────────────────────
exports.resetPassword = async (req, res) => {
  const { email, otp, newPassword } = req.body;

  if (!email || !otp || !newPassword) {
    return res.status(400).json({ error: "Email, OTP, and new password are required." });
  }

  try {
    const result = await authService.resetPassword({ email, otp, newPassword });
    return res.status(200).json({
      message: result.message,
    });
  } catch (error) {
    return handleError(res, error, "resetPassword");
  }
};

// ─── GET /api/auth/me ─────────────────────────────────────────────────────────
exports.getMe = async (req, res) => {
  try {
    const user = await authService.getMe(req.user._id);
    return res.status(200).json({ user });
  } catch (error) {
    return handleError(res, error, "getMe");
  }
};
