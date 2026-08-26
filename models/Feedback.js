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
  },
  { timestamps: true }
);

module.exports = mongoose.model("Feedback", feedbackSchema);
