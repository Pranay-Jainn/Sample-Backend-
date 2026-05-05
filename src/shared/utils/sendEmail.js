const nodemailer = require('nodemailer');

const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: parseInt(process.env.EMAIL_PORT, 10),
    secure: process.env.EMAIL_PORT === '465',
    service: "gmail",
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });
};

const getOtpEmailHTML = (otp, type, name) => {
  const isSignup = type === 'signup';
  const isPasswordReset = type === 'password-reset';
  const heading = isSignup ? 'Verify Your Email' : isPasswordReset ? 'Reset Your Password' : 'Your Login OTP';
  const subtext = isSignup
    ? 'You\'re almost there! Use the code below to verify your NexTix account.'
    : isPasswordReset
    ? 'Use the code below to reset your NexTix account password.'
    : 'Use the code below to log in to your NexTix account.';

  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>NexTix OTP</title>
</head>
<body style="margin:0;padding:0;background-color:#0d0f1a;font-family:'Segoe UI',Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#0d0f1a;padding:40px 0;">
    <tr>
      <td align="center">
        <table width="560" cellpadding="0" cellspacing="0" style="background:linear-gradient(145deg,#13162b,#1a1d35);border-radius:20px;border:1px solid rgba(255,255,255,0.08);overflow:hidden;">
          <!-- Header -->
          <tr>
            <td style="background:linear-gradient(135deg,#e85d2f,#f57c3a);padding:32px 40px;text-align:center;">
              <h1 style="margin:0;font-size:28px;font-weight:800;color:#ffffff;letter-spacing:-0.5px;">NexTix</h1>
              <p style="margin:6px 0 0;font-size:13px;color:rgba(255,255,255,0.85);letter-spacing:2px;text-transform:uppercase;">Movie Booking Platform</p>
            </td>
          </tr>
          <!-- Body -->
          <tr>
            <td style="padding:40px 40px 32px;">
              <h2 style="margin:0 0 8px;font-size:22px;color:#f0f0f0;font-weight:700;">${heading}</h2>
              <p style="margin:0 0 28px;font-size:15px;color:#9a9cb8;line-height:1.6;">
                Hi ${name ? name : 'there'}, ${subtext}
              </p>

              <!-- OTP Box -->
              <div style="background:rgba(232,93,47,0.1);border:2px solid rgba(232,93,47,0.35);border-radius:14px;padding:28px;text-align:center;margin-bottom:28px;">
                <p style="margin:0 0 10px;font-size:12px;color:#9a9cb8;text-transform:uppercase;letter-spacing:2px;">Your One-Time Password</p>
                <div style="font-size:44px;font-weight:800;letter-spacing:14px;color:#e85d2f;font-family:'Courier New',monospace;">${otp}</div>
                <p style="margin:12px 0 0;font-size:12px;color:#9a9cb8;">Valid for <strong style="color:#e85d2f;">10 minutes</strong></p>
              </div>

              <p style="margin:0;font-size:13px;color:#6b6d85;line-height:1.7;">
                If you didn't request this, you can safely ignore this email. Do not share this OTP with anyone.
              </p>
            </td>
          </tr>
          <!-- Footer -->
          <tr>
            <td style="padding:20px 40px 32px;border-top:1px solid rgba(255,255,255,0.06);">
              <p style="margin:0;font-size:12px;color:#4a4c62;text-align:center;">
                © ${new Date().getFullYear()} NexTix. All rights reserved.<br/>
                This is an automated message — please do not reply.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `.trim();
};

const sendOTPEmail = async (to, otp, type = 'signup', name = '') => {
  console.log(`\n=========================================`);
  console.log(`🔑 DEV MODE: OTP for ${to} is: ${otp}`);
  console.log(`=========================================\n`);

  // If SMTP not configured, just log and return (don't throw)
  if (!process.env.EMAIL_PASS || process.env.EMAIL_PASS.includes('your_')) {
    console.log(`⚠️ Email not sent because SMTP credentials are not configured.`);
    return { success: false, reason: 'SMTP not configured' };
  }

  // Create transporter and send email without verification
  // This makes it truly non-blocking
  const transporter = createTransporter();

  try {
    console.log("📡 Sending email (no verification)...");

    const info = await transporter.sendMail({
      from: process.env.EMAIL_FROM,
      to,
      subject:
        type === 'signup'
          ? '🎟️ NexTix — Verify Your Email'
          : type === 'password-reset'
          ? '🔐 NexTix — Reset Your Password'
          : '🔐 NexTix — Your Login OTP',
      html: getOtpEmailHTML(otp, type, name),
    });

    console.log("✅ Email sent successfully:", info.messageId);
    return { success: true, messageId: info.messageId };

  } catch (error) {
    console.error("❌ Email sending failed:", error.message);
    console.error("Error details:", {
      code: error.code,
      command: error.command,
      response: error.response,
    });
    
    // Don't throw - just return error info
    return { success: false, error: error.message };
  }
};

module.exports = { sendOTPEmail };
