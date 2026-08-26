const express = require("express");
const router = express.Router();
const { requireAdmin } = require("../middleware/auth");
const { submitFeedback, getFeedback } = require("../controllers/feedbackController");

router.post("/", submitFeedback);
router.get("/", requireAdmin, getFeedback);

module.exports = router;