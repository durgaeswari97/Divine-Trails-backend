// One shared "system" mailbox sends every notification.
// Visitors never see an individual admin's personal email.
//
// Uses Brevo (https://www.brevo.com) over plain HTTPS instead of SMTP.
// Render's free web services block outbound SMTP ports (25, 465, 587),
// so nodemailer + Gmail does not work on the free tier. Brevo's API is
// called over HTTPS (port 443), which is never blocked.
//
// With Brevo's "single sender" verification, the Gmail address
// divinetrails.noreply@gmail.com can be verified once and then used to
// send to ANY recipient (unlike Resend's free sandbox address, which only
// delivers to the account owner's own email).
//
// Required Render Environment Variables:
//
// BREVO_API_KEY  — from Brevo > SMTP & API > API Keys
// EMAIL_FROM     — the verified sender, e.g.
//                  "Divine Trails <divinetrails.noreply@gmail.com>"
//                  (a plain address such as divinetrails.noreply@gmail.com
//                  also works)

const BREVO_URL = "https://api.brevo.com/v3/smtp/email";
const TIMEOUT_MS = 15000;

// Accepts either "Name <address@example.com>" or "address@example.com".
function parseFrom(value) {
  const match = /^\s*(.*?)\s*<([^<>]+)>\s*$/.exec(value || "");
  if (match) {
    return { name: match[1].replace(/^"|"$/g, "") || "Divine Trails", email: match[2].trim() };
  }
  return { name: "Divine Trails", email: String(value || "").trim() };
}

// Fails softly: logs and returns { sent: false, reason }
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

  if (!process.env.BREVO_API_KEY || !process.env.EMAIL_FROM) {
    console.warn("BREVO_API_KEY / EMAIL_FROM not set — skipping email send.");

    return {
      sent: false,
      reason: "Email not configured",
    };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const res = await fetch(BREVO_URL, {
      method: "POST",

      headers: {
        "api-key": process.env.BREVO_API_KEY,
        "Content-Type": "application/json",
        accept: "application/json",
      },

      body: JSON.stringify({
        sender: parseFrom(process.env.EMAIL_FROM),
        to: [{ email: to }],
        subject,
        textContent: text,
      }),

      signal: controller.signal,
    });

    // Brevo answers 201 with { messageId } on success and
    // { code, message } on failure. Read it defensively.
    let data = {};
    try {
      data = await res.json();
    } catch {
      data = {};
    }

    if (!res.ok) {
      console.error("Email send failed:", data.message || data);

      return {
        sent: false,
        reason: data.message || `Brevo error (HTTP ${res.status})`,
      };
    }

    console.log("Email sent successfully to:", to);

    return {
      sent: true,
    };
  } catch (err) {
    const reason = err.name === "AbortError" ? "Email request timed out" : err.message;
    console.error("Email send failed:", reason);

    return {
      sent: false,
      reason,
    };
  } finally {
    clearTimeout(timer);
  }
}

module.exports = {
  sendEmail,
};