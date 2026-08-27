// Uses Fast2SMS's "Quick SMS" route (route: "q") — works without DLT
// template registration, good for development/testing.
//
// IMPORTANT:
// The Quick SMS route only supports plain English/ASCII text.
// Tamil/Hindi Unicode SMS may not work reliably.
// Email notification carries the full Tamil/Hindi text.

const FAST2SMS_URL = "https://www.fast2sms.com/dev/bulkV2";

// Fails softly: logs the error and returns { sent: false }
// instead of throwing and breaking the request-status update.
async function sendSms(toMobile, message) {
  if (!toMobile) {
    return {
      sent: false,
      reason: "No mobile number provided",
    };
  }

  if (!process.env.FAST2SMS_API_KEY) {
    console.warn(
      "FAST2SMS_API_KEY not set — skipping SMS send."
    );

    return {
      sent: false,
      reason: "SMS not configured",
    };
  }

  // Fast2SMS expects a bare 10-digit Indian number.
  // Removes +91, spaces, brackets, hyphens, etc.
  const cleanNumber = toMobile
    .replace(/\D/g, "")
    .slice(-10);

  if (cleanNumber.length !== 10) {
    console.warn(
      "Invalid mobile number for SMS:",
      toMobile
    );

    return {
      sent: false,
      reason: "Invalid mobile number",
    };
  }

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
      console.error(
        "Fast2SMS send failed:",
        data.message || data
      );

      // Fast2SMS may return message as:
      // 1. string
      // 2. array
      // 3. object
      //
      // So don't blindly call .join().
      let reason = "Unknown Fast2SMS error";

      if (typeof data.message === "string") {
        reason = data.message;
      } else if (Array.isArray(data.message)) {
        reason = data.message.join(", ");
      } else if (data.message) {
        reason = JSON.stringify(data.message);
      }

      return {
        sent: false,
        reason,
      };
    }

    console.log(
      "SMS sent successfully to:",
      cleanNumber
    );

    return {
      sent: true,
    };
  } catch (err) {
    console.error(
      "SMS send failed:",
      err.message
    );

    return {
      sent: false,
      reason: err.message,
    };
  }
}

module.exports = {
  sendSms,
};