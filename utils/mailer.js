// One shared "system" mailbox sends every notification.
// Visitors never see an individual admin's personal email.
//
// Uses Resend (https://resend.com) over plain HTTPS instead of Gmail SMTP.
// Render's free web services block outbound SMTP ports (25, 465, 587),
// so nodemailer + Gmail no longer works on the free tier. Resend's API
// is called over HTTPS (port 443), which is never blocked.
//
// Required Render Environment Variables:
//
// RESEND_API_KEY   — from https://resend.com/api-keys
// EMAIL_FROM       — the "from" address, e.g. "Divine Trails <onboarding@resend.dev>"
//                    (use "onboarding@resend.dev" until you verify your own
//                    domain in the Resend dashboard; after verification you
//                    can send from your own domain, e.g. no-reply@divinetrails.com)

const RESEND_URL = "https://api.resend.com/emails";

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

  if (!process.env.RESEND_API_KEY || !process.env.EMAIL_FROM) {
    console.warn(
      "RESEND_API_KEY / EMAIL_FROM not set — skipping email send."
    );

    return {
      sent: false,
      reason: "Email not configured",
    };
  }

  try {
    const res = await fetch(RESEND_URL, {
      method: "POST",

      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },

      body: JSON.stringify({
        from: process.env.EMAIL_FROM,
        to: [to],
        subject,
        text,
      }),
    });

    const data = await res.json();

    if (!res.ok) {
      console.error(
        "Email send failed:",
        data.message || data
      );

      return {
        sent: false,
        reason: data.message || "Unknown Resend error",
      };
    }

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