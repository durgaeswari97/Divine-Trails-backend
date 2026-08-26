const express = require("express");
const router = express.Router();
const { requireAdmin } = require("../middleware/auth");
const {
  getFestivals,
  getNextDateForFestival,
  createFestival,
  addFestivalDates,
} = require("../controllers/festivalController");

router.get("/", getFestivals);
router.get("/next/:name", getNextDateForFestival);

router.post("/", requireAdmin, createFestival);
router.patch("/:name/dates", requireAdmin, addFestivalDates);

module.exports = router;