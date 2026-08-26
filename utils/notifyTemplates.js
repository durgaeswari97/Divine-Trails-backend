// Short, plain-language notification text in the visitor's own language.
// Kept separate from the main i18n locale files (en.json/ta.json/hi.json)
// since those are frontend-only — this is what the BACKEND sends out as
// an SMS/email, so it needs its own copy here.

const TEMPLATES = {
  en: {
    acceptedSubject: "Your request has been accepted — Divine Trails",
    accepted: (name, temple) =>
      `Hi ${name}, your request submitted for ${temple} has been reviewed and ACCEPTED by the temple administration. Thank you for helping us improve the temple experience. — Divine Trails`,
    deniedSubject: "Update on your request — Divine Trails",
    denied: (name, temple) =>
      `Hi ${name}, your request submitted for ${temple} has been reviewed and could not be approved at this time. Thank you for reaching out. — Divine Trails`,
    reasonSuffix: (note) => ` Reason: ${note}`,
  },
  ta: {
    acceptedSubject: "உங்கள் கோரிக்கை ஏற்கப்பட்டது — தெய்வீகப் பயணம்",
    accepted: (name, temple) =>
      `வணக்கம் ${name}, ${temple} கோவிலுக்கு நீங்கள் சமர்ப்பித்த கோரிக்கை ஆலய நிர்வாகத்தால் ஏற்றுக்கொள்ளப்பட்டது. கோவில் அனுபவத்தை மேம்படுத்த உதவியதற்கு நன்றி. — தெய்வீகப் பயணம்`,
    deniedSubject: "உங்கள் கோரிக்கை குறித்த புதுப்பிப்பு — தெய்வீகப் பயணம்",
    denied: (name, temple) =>
      `வணக்கம் ${name}, ${temple} கோவிலுக்கு நீங்கள் சமர்ப்பித்த கோரிக்கையை இந்த நேரத்தில் அங்கீகரிக்க முடியவில்லை. தொடர்பு கொண்டதற்கு நன்றி. — தெய்வீகப் பயணம்`,
    reasonSuffix: (note) => ` காரணம்: ${note}`,
  },
  hi: {
    acceptedSubject: "आपका अनुरोध स्वीकार कर लिया गया है — दिव्य यात्रा",
    accepted: (name, temple) =>
      `नमस्ते ${name}, ${temple} मंदिर के लिए आपके द्वारा भेजा गया अनुरोध मंदिर प्रशासन द्वारा स्वीकार कर लिया गया है। मंदिर अनुभव को बेहतर बनाने में मदद करने के लिए धन्यवाद। — दिव्य यात्रा`,
    deniedSubject: "आपके अनुरोध पर अपडेट — दिव्य यात्रा",
    denied: (name, temple) =>
      `नमस्ते ${name}, ${temple} मंदिर के लिए आपके द्वारा भेजा गया अनुरोध इस समय स्वीकृत नहीं किया जा सका। संपर्क करने के लिए धन्यवाद। — दिव्य यात्रा`,
    reasonSuffix: (note) => ` कारण: ${note}`,
  },
};

// status: "Accepted" | "Denied"
function buildNotification({ status, language, visitorName, templeName, adminNote }) {
  const lang = TEMPLATES[language] ? language : "en";
  const t = TEMPLATES[lang];

  const isAccepted = status === "Accepted";
  const subject = isAccepted ? t.acceptedSubject : t.deniedSubject;
  let body = isAccepted
    ? t.accepted(visitorName, templeName)
    : t.denied(visitorName, templeName);

  if (adminNote && adminNote.trim()) {
    body += t.reasonSuffix(adminNote.trim());
  }

  return { subject, body };
}

module.exports = { buildNotification };