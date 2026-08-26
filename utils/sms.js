// Uses Fast2SMS's "Quick SMS" route (route: "q") — works without DLT
// template registration, good for development/testing. Switch to a DLT
// registered route + approved template before real production launch
// (per Fast2SMS's compliance requirements for India).
//
// IMPORTANT: the Quick SMS route only supports plain English/ASCII text.
// It can't reliably deliver Tamil/Hindi unicode SMS. So SMS notifications
// always go out in English regardless of the visitor's language — the
// EMAIL notification is the one that carries the full Tamil/Hindi text
// (email has no such restriction). This is a Fast2SMS route limitation,
// not something fixable in this code — a DLT unicode route removes the
// restriction later if needed.

const FAST2SMS_URL = "https://www.fast2sms.com/dev/bulkV2";

// Fails soft: logs and returns { sent: false } instead of throwing.
async function sendSms(toMobile, message) {
  if (!toMobile) return { sent: false, reason: "No mobile number provided" };
  if (!process.env.FAST2SMS_API_KEY) {
    console.warn("FAST2SMS_API_KEY not set — skipping SMS send.");
    return { sent: false, reason: "SMS not configured" };
  }

  // Fast2SMS expects a bare 10-digit Indian number (no +91 / spaces).
  const cleanNumber = toMobile.replace(/\D/g, "").slice(-10);

  try {
    const res = await fetch(FAST2SMS_URL, {
      method: "POST",
      headers: {
        authorization: process.env.FAST2SMS_API_KEY,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        route: "q",
        message,
        language: "english",
        flash: 0,
        numbers: cleanNumber,
      }),
    });

    const data = await res.json();
    if (!data.return) {
      console.error("Fast2SMS send failed:", data.message || data);
      return { sent: false, reason: (data.message || []).join(", ") || "Unknown error" };
    }
    return { sent: true };
  } catch (err) {
    console.error("SMS send failed:", err.message);
    return { sent: false, reason: err.message };
  }
}

module.exports = { sendSms };