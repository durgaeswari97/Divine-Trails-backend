const mongoose = require("mongoose");

// One request document per visitor submission (new facility suggestion,
// problem report, or general request). templeId matches Temple.id (the
// numeric id), not Mongo's _id — same convention as Festival.templeIds.
const requestSchema = new mongoose.Schema(
  {
    templeId: { type: Number, required: true },
    type: {
      type: String,
      enum: ["newFacility", "reportProblem", "general"],
      required: true,
    },

    visitorName: { type: String, required: true },
    visitorMobile: { type: String, required: true },
    visitorEmail: { type: String, default: null },
    // Captured from i18n.language at submission time, so the accept/deny
    // notification can be sent back in the same language the visitor
    // used the site in. Falls back to "en" if somehow missing.
    language: { type: String, enum: ["en", "ta", "hi"], default: "en" },

    // type === "newFacility"
    facilityName: String,
    categoryKey: String,

    // type === "reportProblem"
    facilityKey: String,
    facilityLabel: String,

    // type === "newFacility" | "reportProblem" | "general"
    message: String,
    imageUrls: [String],

    status: {
      type: String,
      enum: ["Pending", "Accepted", "Denied"],
      default: "Pending",
    },
    // Optional note the admin can attach when accepting/denying — included
    // in the notification message if present (e.g. reason for denial).
    adminNote: { type: String, default: null },
    // Official, structured reason picked by the admin when a request is
    // Denied (see DENY_REASON_KEYS in utils/notifyTemplates.js). adminNote
    // above carries the free-text detail that goes with it.
    denyReasonKey: { type: String, default: null },
    // Set once a notification has actually been sent, so a retry doesn't
    // double-send if something fails partway.
    notifiedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Request", requestSchema);