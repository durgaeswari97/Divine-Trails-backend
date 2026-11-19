const Feedback = require("../models/Feedback");

// POST /api/feedback
// body: { templeId, templeName, rating, message,
//         visitorName?, visitorAge?, visitorPlace?, visitorMobile?, language? }
async function submitFeedback(req, res) {
  try {
    const {
      templeId,
      templeName,
      rating,
      message,
      visitorName,
      visitorAge,
      visitorPlace,
      visitorMobile,
      language,
    } = req.body;
    if (!templeId || !templeName || !rating || !message) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const feedback = await Feedback.create({
      templeId,
      templeName,
      rating,
      message,
      visitorName,
      visitorAge,
      visitorPlace,
      visitorMobile,
      language: ["en", "ta", "hi"].includes(language) ? language : "en",
    });
    res.status(201).json(feedback);
  } catch (err) {
    if (err.name === "ValidationError") {
      return res.status(400).json({ message: "Invalid feedback data", error: err.message });
    }
    res.status(500).json({ message: "Failed to submit feedback", error: err.message });
  }
}

// GET /api/feedback   (admin only, optional ?templeId=1)
async function getFeedback(req, res) {
  try {
    const filter = {};
    if (req.query.templeId) filter.templeId = Number(req.query.templeId);

    const feedback = await Feedback.find(filter).sort({ createdAt: -1 });
    res.json(feedback);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch feedback", error: err.message });
  }
}

module.exports = { submitFeedback, getFeedback };