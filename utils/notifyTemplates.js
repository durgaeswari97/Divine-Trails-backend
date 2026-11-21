// Short, plain-language notification text in the visitor's own language.
// Kept separate from the main i18n locale files (en.json/ta.json/hi.json)
// since those are frontend-only — this is what the BACKEND sends out as
// an SMS/email, so it needs its own copy here.

const SIGNATURES = { en: "Divine Trails", ta: "தெய்வீகப் பயணம்", hi: "दिव्य यात्रा" };

const TEMPLATES = {
  en: {
    acceptedSubject: "Your request has been accepted — Divine Trails",
    accepted: (name, temple) =>
      `Hi ${name}, your request submitted for ${temple} has been reviewed and ACCEPTED by the temple administration. Thank you for helping us improve the temple experience. — Divine Trails`,
    deniedSubject: "Update on your request — Divine Trails",
    denied: (name, temple) =>
      `Hi ${name}, your request submitted for ${temple} has been reviewed and could not be approved at this time. Thank you for reaching out. — Divine Trails`,
    reasonSuffix: (label, note) => ` Reason: ${label}${note ? ` — ${note}` : ""}.`,
  },
  ta: {
    acceptedSubject: "உங்கள் கோரிக்கை ஏற்கப்பட்டது — தெய்வீகப் பயணம்",
    accepted: (name, temple) =>
      `வணக்கம் ${name}, ${temple} கோவிலுக்கு நீங்கள் சமர்ப்பித்த கோரிக்கை ஆலய நிர்வாகத்தால் ஏற்றுக்கொள்ளப்பட்டது. கோவில் அனுபவத்தை மேம்படுத்த உதவியதற்கு நன்றி. — தெய்வீகப் பயணம்`,
    deniedSubject: "உங்கள் கோரிக்கை குறித்த புதுப்பிப்பு — தெய்வீகப் பயணம்",
    denied: (name, temple) =>
      `வணக்கம் ${name}, ${temple} கோவிலுக்கு நீங்கள் சமர்ப்பித்த கோரிக்கையை இந்த நேரத்தில் அங்கீகரிக்க முடியவில்லை. தொடர்பு கொண்டதற்கு நன்றி. — தெய்வீகப் பயணம்`,
    reasonSuffix: (label, note) => ` காரணம்: ${label}${note ? ` — ${note}` : ""}.`,
  },
  hi: {
    acceptedSubject: "आपका अनुरोध स्वीकार कर लिया गया है — दिव्य यात्रा",
    accepted: (name, temple) =>
      `नमस्ते ${name}, ${temple} मंदिर के लिए आपके द्वारा भेजा गया अनुरोध मंदिर प्रशासन द्वारा स्वीकार कर लिया गया है। मंदिर अनुभव को बेहतर बनाने में मदद करने के लिए धन्यवाद। — दिव्य यात्रा`,
    deniedSubject: "आपके अनुरोध पर अपडेट — दिव्य यात्रा",
    denied: (name, temple) =>
      `नमस्ते ${name}, ${temple} मंदिर के लिए आपके द्वारा भेजा गया अनुरोध इस समय स्वीकृत नहीं किया जा सका। संपर्क करने के लिए धन्यवाद। — दिव्य यात्रा`,
    reasonSuffix: (label, note) => ` कारण: ${label}${note ? ` — ${note}` : ""}।`,
  },
};

// Official reasons an admin can pick when denying a request. Keys are what
// gets stored in the database (Request.denyReasonKey); the text is what the
// visitor receives, in their own language.
const DENY_REASONS = {
  budget: {
    en: "Budget / funds are not available at present",
    ta: "தற்போது நிதி ஒதுக்கீடு இல்லை",
    hi: "वर्तमान में बजट/धनराशि उपलब्ध नहीं है",
  },
  technical: {
    en: "Not technically feasible at this temple (space, structure or safety)",
    ta: "இந்தக் கோவிலில் தொழில்நுட்ப ரீதியாக சாத்தியமில்லை (இடம், கட்டமைப்பு அல்லது பாதுகாப்பு)",
    hi: "इस मंदिर में तकनीकी रूप से संभव नहीं है (स्थान, संरचना या सुरक्षा)",
  },
  approval: {
    en: "Requires approval from a higher authority (HR&CE / Government)",
    ta: "உயர் அதிகாரிகளின் (இந்து சமய அறநிலையத் துறை / அரசு) அனுமதி தேவை",
    hi: "उच्च प्राधिकारी (HR&CE / सरकार) की मंजूरी आवश्यक है",
  },
  inProgress: {
    en: "Already planned or work is in progress",
    ta: "ஏற்கனவே திட்டமிடப்பட்டுள்ளது அல்லது பணி நடந்து வருகிறது",
    hi: "पहले से योजनाबद्ध है या कार्य प्रगति पर है",
  },
  duplicate: {
    en: "Duplicate of an existing request",
    ta: "ஏற்கனவே உள்ள கோரிக்கையின் நகல்",
    hi: "मौजूदा अनुरोध की प्रतिलिपि",
  },
  insufficient: {
    en: "Not enough information to act on this request",
    ta: "இந்தக் கோரிக்கையில் நடவடிக்கை எடுக்கப் போதுமான தகவல் இல்லை",
    hi: "इस अनुरोध पर कार्रवाई के लिए पर्याप्त जानकारी नहीं है",
  },
  other: {
    en: "Other (see note)",
    ta: "மற்றவை (குறிப்பைப் பார்க்கவும்)",
    hi: "अन्य (टिप्पणी देखें)",
  },
};
const DENY_REASON_KEYS = Object.keys(DENY_REASONS);

// status: "Accepted" | "Denied"
function buildNotification({ status, language, visitorName, templeName, adminNote, reasonKey }) {
  const lang = TEMPLATES[language] ? language : "en";
  const t = TEMPLATES[lang];

  const isAccepted = status === "Accepted";

  // The Tamil/Hindi sentences add their own "கோவிலுக்கு" / "मंदिर के लिए"
  // after the temple name, but the stored names already end in
  // கோவில் / मंदिर, which produced "... கோவில் கோவிலுக்கு". Strip the
  // trailing generic word first (English keeps "Temple" as-is).
  if (lang !== "en" && templeName) {
    templeName = templeName.replace(/\s+(கோவில்|मंदिर|Temple)\s*$/i, "");
  }
  const subject = isAccepted ? t.acceptedSubject : t.deniedSubject;
  let body = isAccepted
    ? t.accepted(visitorName, templeName)
    : t.denied(visitorName, templeName);

  if (!isAccepted) {
    // Keep the "— Divine Trails" signature at the very end: pull it off,
    // add the reason, then put it back.
    const signature = ` — ${SIGNATURES[lang]}`;
    const hasSignature = body.endsWith(signature);
    if (hasSignature) body = body.slice(0, -signature.length);

    // Drop trailing punctuation from the admin's note — the template adds
    // its own full stop, which otherwise gave "instead.. — Divine Trails".
    const note = adminNote && adminNote.trim() ? adminNote.trim().replace(/[.\u0964!?\s]+$/, "") : "";
    const label = reasonKey && DENY_REASONS[reasonKey] ? DENY_REASONS[reasonKey][lang] : "";
    if (label) {
      // Don't repeat "Other (see note)" as a label when it's the only thing
      // the visitor would read — the note itself is the real reason.
      body += reasonKey === "other" && note ? t.reasonSuffix(note, "") : t.reasonSuffix(label, note);
    } else if (note) {
      body += t.reasonSuffix(note, "");
    }

    if (hasSignature) body += signature;
  }

  return { subject, body };
}

module.exports = { buildNotification, DENY_REASON_KEYS };