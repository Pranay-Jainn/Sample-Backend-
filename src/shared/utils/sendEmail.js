const { Resend } = require('resend');

// Initialize Resend with API key (only if available)
let resend = null;
if (process.env.RESEND_API_KEY) {
  resend = new Resend(process.env.RESEND_API_KEY);
}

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

  // Check if Resend API key is configured
  if (!process.env.RESEND_API_KEY || !resend) {
    console.log(`⚠️ Email not sent because Resend API key is not configured.`);
    console.log(`⚠️ Please set RESEND_API_KEY environment variable.`);
    return { success: false, reason: 'Resend API key not configured' };
  }

  try {
    console.log("📡 Sending email via Resend...");

    const subject =
      type === 'signup'
        ? '🎟️ NexTix — Verify Your Email'
        : type === 'password-reset'
        ? '🔐 NexTix — Reset Your Password'
        : '🔐 NexTix — Your Login OTP';

    const data = await resend.emails.send({
      from: process.env.EMAIL_FROM || 'NexTix <onboarding@resend.dev>',
      to: [to],
      subject: subject,
      html: getOtpEmailHTML(otp, type, name),
    });

    console.log("✅ Email sent successfully via Resend:", data.id);
    return { success: true, messageId: data.id };

  } catch (error) {
    console.error("❌ Email sending failed:", error.message);
    console.error("Error details:", error);
    
    // Don't throw - just return error info
    return { success: false, error: error.message };
  }
};

// Generic sendEmail function for other use cases (partner requests, etc.)
const sendEmail = async ({ to, subject, html }) => {
  console.log(`\n📧 Sending email to: ${to}`);
  console.log(`📋 Subject: ${subject}\n`);

  // Check if Resend API key is configured
  if (!process.env.RESEND_API_KEY || !resend) {
    console.log(`⚠️ Email not sent because Resend API key is not configured.`);
    console.log(`⚠️ Please set RESEND_API_KEY environment variable.`);
    return { success: false, reason: 'Resend API key not configured' };
  }

  try {
    console.log("📡 Sending email via Resend...");

    const data = await resend.emails.send({
      from: process.env.EMAIL_FROM || 'NexTix <onboarding@resend.dev>',
      to: [to],
      subject: subject,
      html: html,
    });

    console.log("✅ Email sent successfully via Resend:", data.id);
    return { success: true, messageId: data.id };

  } catch (error) {
    console.error("❌ Email sending failed:", error.message);
    console.error("Error details:", error);
    
    return { success: false, error: error.message };
  }
};

module.exports = { sendOTPEmail, sendEmail };
