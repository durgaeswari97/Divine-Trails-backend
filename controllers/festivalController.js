const Festival = require("../models/Festival");

// Shared helper — same logic as the old festivalDates.js helpers, just
// reading from Mongo instead of a static array.
function expandAndFilter(festivals, days) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const future = new Date(today);
  future.setDate(future.getDate() + days);

  const results = [];
  festivals.forEach((festival) => {
    festival.dates.forEach((dateStr) => {
      const d = new Date(dateStr);
      if (d >= today && d <= future) {
        results.push({
          ...festival.toObject(),
          nextDate: dateStr,
          daysAway: Math.round((d - today) / (1000 * 60 * 60 * 24)),
        });
      }
    });
  });

  return results.sort((a, b) => new Date(a.nextDate) - new Date(b.nextDate));
}

// A non-superAdmin can only touch festivals that include at least one
// temple they're assigned to — same spirit as requireTempleAccess, but
// festivals aren't keyed by a single :id param so it's checked here
// against the festival's own templeIds instead.
function canManageFestival(admin, festival) {
  if (!admin) return false;
  if (admin.role === "superAdmin") return true;
  const allowed = admin.templeIds || [];
  return festival.templeIds.some((t) => allowed.some((a) => a.toString() === t.toString()));
}

// GET /api/festivals?days=7            → banner (next 7 days, all temples)
// GET /api/festivals?days=365           → calendar page (next year, all temples)
// GET /api/festivals?templeId=1&days=30 → a single temple's upcoming festivals
async function getFestivals(req, res) {
  try {
    const days = Number(req.query.days) || 30;
    const filter = {};

    if (req.query.templeId) {
      filter.templeIds = Number(req.query.templeId);
    }

    const festivals = await Festival.find(filter);
    res.json(expandAndFilter(festivals, days));
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch festivals", error: err.message });
  }
}

// GET /api/festivals/next/:name
async function getNextDateForFestival(req, res) {
  try {
    const festival = await Festival.findOne({ name: req.params.name });
    if (!festival) return res.status(404).json({ message: "Festival not found" });

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const future = festival.dates
      .map((d) => new Date(d))
      .filter((d) => d >= today)
      .sort((a, b) => a - b);

    res.json({ nextDate: future[0] || null });
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch next date", error: err.message });
  }
}

// POST /api/festivals   (admin only)
// body: { name, dates: ["2028-03-01"], templeIds: [1,2], description, icon }
// Creates a brand new festival entry. A templeAdmin can only create one
// scoped to temple(s) they manage; superAdmin can create for any temple.
async function createFestival(req, res) {
  try {
    const { name, dates, templeIds, description, icon } = req.body;

    if (!name || !Array.isArray(dates) || dates.length === 0 || !Array.isArray(templeIds) || templeIds.length === 0) {
      return res.status(400).json({ message: "name, dates[], and templeIds[] are required" });
    }

    if (req.admin.role !== "superAdmin") {
      const allowed = req.admin.templeIds || [];
      const ok = templeIds.every((t) => allowed.some((a) => a.toString() === t.toString()));
      if (!ok) {
        return res.status(403).json({ message: "Not authorized for one or more of these temples" });
      }
    }

    const existing = await Festival.findOne({ name });
    if (existing) {
      return res.status(409).json({
        message: "A festival with this name already exists — use PATCH /api/festivals/:name/dates to add dates to it instead.",
      });
    }

    const festival = await Festival.create({ name, dates, templeIds, description, icon });
    res.status(201).json({ message: "Festival created", festival });
  } catch (err) {
    res.status(500).json({ message: "Failed to create festival", error: err.message });
  }
}

// PATCH /api/festivals/:name/dates   (admin only)
// body: { dates: ["2028-03-01", "2029-02-18"] }
// Adds new dates to an existing festival (e.g. extending Karthigai Deepam
// from 2026-2027 into 2028+) without disturbing its existing dates.
// Duplicate dates are ignored.
async function addFestivalDates(req, res) {
  try {
    const { dates } = req.body;
    if (!Array.isArray(dates) || dates.length === 0) {
      return res.status(400).json({ message: "dates[] is required" });
    }

    const festival = await Festival.findOne({ name: req.params.name });
    if (!festival) return res.status(404).json({ message: "Festival not found" });

    if (!canManageFestival(req.admin, festival)) {
      return res.status(403).json({ message: "Not authorized for this festival's temples" });
    }

    const existingSet = new Set(festival.dates);
    dates.forEach((d) => existingSet.add(d));
    festival.dates = Array.from(existingSet).sort();

    await festival.save();
    res.json({ message: "Festival dates updated", festival });
  } catch (err) {
    res.status(500).json({ message: "Failed to update festival dates", error: err.message });
  }
}

module.exports = {
  getFestivals,
  getNextDateForFestival,
  createFestival,
  addFestivalDates,
};