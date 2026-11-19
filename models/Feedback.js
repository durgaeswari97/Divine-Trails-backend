const mongoose = require("mongoose");

const feedbackSchema = new mongoose.Schema(
  {
    templeId: { type: Number, required: true },
    templeName: { type: String, required: true },
    rating: {
      type: String,
      enum: [
        "⭐⭐⭐⭐⭐ Excellent",
        "⭐⭐⭐⭐ Good",
        "⭐⭐⭐ Average",
        "⭐⭐ Poor",
      ],
      required: true,
    },
    message: { type: String, required: true },

    // Visitor details from the feedback form. All optional so feedback
    // saved before these fields existed is still valid.
    visitorName: { type: String, trim: true },
    visitorAge: { type: Number, min: 1, max: 120 },
    visitorPlace: { type: String, trim: true },
    visitorMobile: { type: String, trim: true, match: /^[0-9]{10}$/ },
    // Language the visitor used the site in (en / ta / hi)
    language: { type: String, enum: ["en", "ta", "hi"], default: "en" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Feedback", feedbackSchema);