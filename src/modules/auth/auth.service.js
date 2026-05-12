const crypto = require("crypto");
const jwt = require("jsonwebtoken");
const User = require("../../models/User");
const { sendOTPEmail } = require("../../shared/utils/sendEmail");

const OTP_EXPIRY_MS =
  (parseInt(process.env.OTP_EXPIRY_MINUTES, 10) || 10) * 60 * 1000;
const OTP_RESEND_COOLDOWN_MS = 60 * 1000; // 60 seconds

// ─── Helpers ──────────────────────────────────────────────────────────────────

const generateOTP = () => crypto.randomInt(100000, 999999).toString();

const generateToken = (userId, role = 'user') =>
  jwt.sign({ id: userId, role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });

const validatePassword = (password) => {
  const errors = [];
  if (!password || password.length < 8)
    errors.push("Password must be at least 8 characters.");
  if (!/\d/.test(password))
    errors.push("Password must contain at least one number.");
  if (!/[A-Z]/.test(password))
    errors.push("Password must contain at least one uppercase letter.");
  if (!/[a-z]/.test(password))
    errors.push("Password must contain at least one lowercase letter.");
  if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password))
    errors.push("Password must contain at least one special character.");
  return errors;
};

const getCooldownSecondsLeft = (lastSentAt) => {
  if (!lastSentAt) return 0;
  const elapsed = Date.now() - new Date(lastSentAt).getTime();
  if (elapsed >= OTP_RESEND_COOLDOWN_MS) return 0;
  return Math.ceil((OTP_RESEND_COOLDOWN_MS - elapsed) / 1000);
};

// ─── Service Methods ──────────────────────────────────────────────────────────

/**
 * Create a new unverified user and send a signup OTP.
 * If the user already exists but is unverified, resend the OTP.
 * Supports admin signup with phone, secret key, and admin type selection.
 */
const signup = async ({ name, email, password, phone, isAdmin, adminSecret, adminType }) => {
  const passwordErrors = validatePassword(password);
  if (passwordErrors.length > 0) {
    const err = new Error(passwordErrors[0]);
    err.statusCode = 400;
    err.details = passwordErrors;
    throw err;
  }

  // Admin signup validation
  if (isAdmin) {
    if (!phone) {
      const err = new Error("Phone number is required for admin signup.");
      err.statusCode = 400;
      throw err;
    }
    
    // Debug logging
    console.log('🔍 Admin Secret Debug:');
    console.log('Received adminSecret:', adminSecret);
    console.log('Expected ADMIN_SECRET:', process.env.ADMIN_SECRET);
    console.log('Match:', adminSecret === process.env.ADMIN_SECRET);
    
    if (!adminSecret || adminSecret !== process.env.ADMIN_SECRET) {
      const err = new Error("Invalid admin secret key.");
      err.statusCode = 403;
      throw err;
    }

    // Validate admin type
    const validAdminTypes = ['super_admin', 'movie_admin', 'event_admin', 'dining_admin', 'play_admin', 'sport_admin', 'activity_admin'];
    if (!adminType || !validAdminTypes.includes(adminType)) {
      const err = new Error("Valid admin type is required. Choose from: super_admin, movie_admin, event_admin, dining_admin, play_admin, sport_admin, activity_admin");
      err.statusCode = 400;
      throw err;
    }
  }

  const normalizedEmail = email.toLowerCase();
  const existingUser = await User.findOne({ email: normalizedEmail });

  if (existingUser && existingUser.isVerified) {
    const err = new Error("An account with this email already exists.");
    err.statusCode = 409;
    throw err;
  }

  const otp = generateOTP();
  const otpExpiry = new Date(Date.now() + OTP_EXPIRY_MS);

  if (existingUser && !existingUser.isVerified) {
    existingUser.name = name;
    existingUser.password = password; // pre-save hook will hash it
    existingUser.phone = phone || existingUser.phone;
    existingUser.role = isAdmin ? "admin" : "user";
    existingUser.adminType = isAdmin ? adminType : undefined;
    existingUser.isAdminVerified = isAdmin ? true : false;
    existingUser.otp = otp;
    existingUser.otpExpiry = otpExpiry;
    existingUser.otpType = "signup";
    existingUser.otpLastSentAt = new Date();
    await existingUser.save();
  } else {
    await User.create({
      name,
      email: normalizedEmail,
      password,
      phone: phone || undefined,
      role: isAdmin ? "admin" : "user",
      adminType: isAdmin ? adminType : undefined,
      isAdminVerified: isAdmin ? true : false,
      otp,
      otpExpiry,
      otpType: "signup",
      otpLastSentAt: new Date(),
      isVerified: false,
    });
  }

  // Send email synchronously - wait for it to complete
  try {
    const emailResult = await sendOTPEmail(normalizedEmail, otp, "signup", name);
    if (!emailResult.success) {
      console.error('⚠️ Email sending failed:', emailResult.error || emailResult.reason);
    }
  } catch (emailError) {
    console.error('⚠️ Email sending failed:', emailError.message);
  }

  return { email: normalizedEmail };
};

/**
 * Verify a signup OTP and activate the account.
 */
const verifySignupOtp = async ({ email, otp }) => {
  const user = await User.findOne({ email: email.toLowerCase() }).select(
    "+otp +otpExpiry +otpType"
  );

  if (!user) {
    const err = new Error("No account found with this email.");
    err.statusCode = 404;
    throw err;
  }
  if (user.isVerified) {
    const err = new Error("Account is already verified.");
    err.statusCode = 400;
    throw err;
  }
  if (user.otpType !== "signup") {
    const err = new Error("Invalid OTP type for this action.");
    err.statusCode = 400;
    throw err;
  }
  if (!user.isOtpValid(otp)) {
    const err = new Error(
      "Invalid or expired OTP. Please request a new one."
    );
    err.statusCode = 400;
    throw err;
  }

  user.isVerified = true;
  user.otp = undefined;
  user.otpExpiry = undefined;
  user.otpType = undefined;
  user.otpLastSentAt = undefined;
  await user.save({ validateBeforeSave: false });

  const token = generateToken(user._id, user.role);
  return {
    token,
    user: { 
      id: user._id, 
      name: user.name, 
      email: user.email,
      role: user.role,
      adminType: user.adminType,
      phone: user.phone 
    },
  };
};

/**
 * Authenticate a user with email + password.
 */
const loginWithPassword = async ({ email, password }) => {
  const user = await User.findOne({ email: email.toLowerCase() }).select(
    "+password"
  );

  if (!user) {
    const err = new Error("Invalid email or password.");
    err.statusCode = 401;
    throw err;
  }
  if (!user.isVerified) {
    const err = new Error(
      "Account not verified. Please verify your email first."
    );
    err.statusCode = 403;
    err.needsVerification = true;
    err.email = user.email;
    throw err;
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    const err = new Error("Invalid email or password.");
    err.statusCode = 401;
    throw err;
  }

  const token = generateToken(user._id, user.role);
  return {
    token,
    user: { 
      id: user._id, 
      name: user.name, 
      email: user.email,
      role: user.role,
      adminType: user.adminType,
      phone: user.phone 
    },
  };
};

/**
 * Generate and email a login OTP to a verified user.
 */
const sendLoginOtp = async ({ email }) => {
  const user = await User.findOne({ email: email.toLowerCase() }).select(
    "+otpLastSentAt"
  );

  if (!user) {
    const err = new Error("No account found with this email.");
    err.statusCode = 404;
    throw err;
  }
  if (!user.isVerified) {
    const err = new Error(
      "Account not verified. Please complete signup verification first."
    );
    err.statusCode = 403;
    throw err;
  }

  const cooldownLeft = getCooldownSecondsLeft(user.otpLastSentAt);
  if (cooldownLeft > 0) {
    const err = new Error(
      `Please wait ${cooldownLeft} seconds before requesting a new OTP.`
    );
    err.statusCode = 429;
    err.cooldownSeconds = cooldownLeft;
    throw err;
  }

  const otp = generateOTP();
  user.otp = otp;
  user.otpExpiry = new Date(Date.now() + OTP_EXPIRY_MS);
  user.otpType = "login";
  user.otpLastSentAt = new Date();
  await user.save({ validateBeforeSave: false });

  // Send email synchronously - wait for it to complete
  try {
    const emailResult = await sendOTPEmail(email, otp, "login", user.name);
    if (!emailResult.success) {
      console.error('⚠️ Email sending failed:', emailResult.error || emailResult.reason);
    }
  } catch (emailError) {
    console.error('⚠️ Email sending failed:', emailError.message);
  }
};

/**
 * Verify a login OTP and return a JWT.
 */
const verifyLoginOtp = async ({ email, otp }) => {
  const user = await User.findOne({ email: email.toLowerCase() }).select(
    "+otp +otpExpiry +otpType"
  );

  if (!user) {
    const err = new Error("No account found with this email.");
    err.statusCode = 404;
    throw err;
  }
  if (!user.isVerified) {
    const err = new Error("Account not verified.");
    err.statusCode = 403;
    throw err;
  }
  if (user.otpType !== "login") {
    const err = new Error("No login OTP was requested for this account.");
    err.statusCode = 400;
    throw err;
  }
  if (!user.isOtpValid(otp)) {
    const err = new Error(
      "Invalid or expired OTP. Please request a new one."
    );
    err.statusCode = 400;
    throw err;
  }

  user.otp = undefined;
  user.otpExpiry = undefined;
  user.otpType = undefined;
  user.otpLastSentAt = undefined;
  await user.save({ validateBeforeSave: false });

  const token = generateToken(user._id, user.role);
  return {
    token,
    user: { 
      id: user._id, 
      name: user.name, 
      email: user.email,
      role: user.role,
      adminType: user.adminType,
      phone: user.phone 
    },
  };
};

/**
 * Resend an OTP (signup or login) with cooldown enforcement.
 */
const resendOtp = async ({ email, type }) => {
  if (!["signup", "login"].includes(type)) {
    const err = new Error("Invalid OTP type. Must be 'signup' or 'login'.");
    err.statusCode = 400;
    throw err;
  }

  const user = await User.findOne({ email: email.toLowerCase() }).select(
    "+otp +otpExpiry +otpType +otpLastSentAt"
  );

  if (!user) {
    const err = new Error("No account found with this email.");
    err.statusCode = 404;
    throw err;
  }
  if (type === "signup" && user.isVerified) {
    const err = new Error("Account is already verified.");
    err.statusCode = 400;
    throw err;
  }
  if (type === "login" && !user.isVerified) {
    const err = new Error("Account not verified.");
    err.statusCode = 403;
    throw err;
  }

  const cooldownLeft = getCooldownSecondsLeft(user.otpLastSentAt);
  if (cooldownLeft > 0) {
    const err = new Error(
      `Please wait ${cooldownLeft} seconds before requesting a new OTP.`
    );
    err.statusCode = 429;
    err.cooldownSeconds = cooldownLeft;
    throw err;
  }

  const otp = generateOTP();
  user.otp = otp;
  user.otpExpiry = new Date(Date.now() + OTP_EXPIRY_MS);
  user.otpType = type;
  user.otpLastSentAt = new Date();
  await user.save({ validateBeforeSave: false });

  // Send email synchronously - wait for it to complete
  try {
    const emailResult = await sendOTPEmail(email, otp, type, user.name);
    if (!emailResult.success) {
      console.error('⚠️ Email sending failed:', emailResult.error || emailResult.reason);
    }
  } catch (emailError) {
    console.error('⚠️ Email sending failed:', emailError.message);
  }
};

/**
 * Send password reset OTP to a verified user.
 */
const sendPasswordResetOtp = async ({ email }) => {
  const user = await User.findOne({ email: email.toLowerCase() }).select(
    "+otpLastSentAt"
  );

  if (!user) {
    const err = new Error("No account found with this email.");
    err.statusCode = 404;
    throw err;
  }
  if (!user.isVerified) {
    const err = new Error(
      "Account not verified. Please complete signup verification first."
    );
    err.statusCode = 403;
    throw err;
  }

  const cooldownLeft = getCooldownSecondsLeft(user.otpLastSentAt);
  if (cooldownLeft > 0) {
    const err = new Error(
      `Please wait ${cooldownLeft} seconds before requesting a new OTP.`
    );
    err.statusCode = 429;
    err.cooldownSeconds = cooldownLeft;
    throw err;
  }

  const otp = generateOTP();
  user.otp = otp;
  user.otpExpiry = new Date(Date.now() + OTP_EXPIRY_MS);
  user.otpType = "password-reset";
  user.otpLastSentAt = new Date();
  await user.save({ validateBeforeSave: false });

  // Send email synchronously - wait for it to complete
  try {
    const emailResult = await sendOTPEmail(email, otp, "password-reset", user.name);
    if (!emailResult.success) {
      console.error('⚠️ Email sending failed:', emailResult.error || emailResult.reason);
    }
  } catch (emailError) {
    console.error('⚠️ Email sending failed:', emailError.message);
  }
};

/**
 * Reset password using OTP verification.
 */
const resetPassword = async ({ email, otp, newPassword }) => {
  const passwordErrors = validatePassword(newPassword);
  if (passwordErrors.length > 0) {
    const err = new Error(passwordErrors[0]);
    err.statusCode = 400;
    err.details = passwordErrors;
    throw err;
  }

  const user = await User.findOne({ email: email.toLowerCase() }).select(
    "+otp +otpExpiry +otpType +password"
  );

  if (!user) {
    const err = new Error("No account found with this email.");
    err.statusCode = 404;
    throw err;
  }
  if (!user.isVerified) {
    const err = new Error("Account not verified.");
    err.statusCode = 403;
    throw err;
  }
  if (user.otpType !== "password-reset") {
    const err = new Error("No password reset OTP was requested for this account.");
    err.statusCode = 400;
    throw err;
  }
  if (!user.isOtpValid(otp)) {
    const err = new Error(
      "Invalid or expired OTP. Please request a new one."
    );
    err.statusCode = 400;
    throw err;
  }

  // Update password
  user.password = newPassword; // pre-save hook will hash it
  user.otp = undefined;
  user.otpExpiry = undefined;
  user.otpType = undefined;
  user.otpLastSentAt = undefined;
  await user.save();

  return { message: "Password reset successfully." };
};

/**
 * Return the currently authenticated user's profile.
 */
const getMe = async (userId) => {
  const user = await User.findById(userId);
  if (!user) {
    const err = new Error("User not found.");
    err.statusCode = 404;
    throw err;
  }
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    adminType: user.adminType,
    phone: user.phone,
    isVerified: user.isVerified,
    createdAt: user.createdAt,
  };
};

module.exports = {
  signup,
  verifySignupOtp,
  loginWithPassword,
  sendLoginOtp,
  verifyLoginOtp,
  resendOtp,
  sendPasswordResetOtp,
  resetPassword,
  getMe,
};
