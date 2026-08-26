const nodemailer = require("nodemailer");

// One shared "system" mailbox sends every notification — visitors never
// see an individual admin's personal email. Needs EMAIL_USER (the Gmail
// address) and EMAIL_APP_PASSWORD (a Gmail App Password, NOT the normal
// login password — generate one under Google Account > Security >
// App Passwords, with 2-Step Verification turned on first).
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_APP_PASSWORD,
  },
});

// Fails soft: logs and returns { sent: false } instead of throwing, so a
// missing/invalid email address never blocks the SMS from going out (and
// vice versa) — see requestController.notifyVisitor which calls both.
async function sendEmail(to, subject, text) {
  if (!to) return { sent: false, reason: "No email address provided" };
  if (!process.env.EMAIL_USER || !process.env.EMAIL_APP_PASSWORD) {
    console.warn("EMAIL_USER / EMAIL_APP_PASSWORD not set — skipping email send.");
    return { sent: false, reason: "Email not configured" };
  }

  try {
    await transporter.sendMail({
      from: `"Divine Trails" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      text,
    });
    return { sent: true };
  } catch (err) {
    console.error("Email send failed:", err.message);
    return { sent: false, reason: err.message };
  }
}

module.exports = { sendEmail };