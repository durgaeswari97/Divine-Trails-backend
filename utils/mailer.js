const nodemailer = require("nodemailer");

// One shared "system" mailbox sends every notification.
// Visitors never see an individual admin's personal email.
//
// Required Render Environment Variables:
//
// EMAIL_USER
// EMAIL_APP_PASSWORD
//
// EMAIL_APP_PASSWORD must be a Gmail App Password,
// NOT the normal Gmail login password.
//
// Gmail App Password requires 2-Step Verification.
const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 465,
  secure: true,

  // Force IPv4.
  // This helps when the server/environment has
  // IPv6 connectivity problems.
  family: 4,

  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_APP_PASSWORD,
  },
});

// Fails softly: logs and returns { sent: false }
// instead of throwing.
//
// A missing/invalid email should not block the
// SMS/request-status update.
async function sendEmail(to, subject, text) {
  if (!to) {
    return {
      sent: false,
      reason: "No email address provided",
    };
  }

  if (
    !process.env.EMAIL_USER ||
    !process.env.EMAIL_APP_PASSWORD
  ) {
    console.warn(
      "EMAIL_USER / EMAIL_APP_PASSWORD not set — skipping email send."
    );

    return {
      sent: false,
      reason: "Email not configured",
    };
  }

  try {
    await transporter.sendMail({
      from: `"Divine Trails" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      text,
    });

    console.log(
      "Email sent successfully to:",
      to
    );

    return {
      sent: true,
    };
  } catch (err) {
    console.error(
      "Email send failed:",
      err.message
    );

    return {
      sent: false,
      reason: err.message,
    };
  }
}

module.exports = {
  sendEmail,
};