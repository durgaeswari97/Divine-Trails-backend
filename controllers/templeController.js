const Temple = require("../models/Temple");

// GET /api/temples
// GET /api/temples?ids=1,2,3   (used by the Compare page)
// GET /api/temples?category=Murugan+Temple&search=marud
async function getTemples(req, res) {
  try {
    const { ids, category, search } = req.query;
    const filter = {};

    if (ids) {
      const idList = ids
        .split(",")
        .map((n) => Number(n.trim()))
        .filter((n) => !Number.isNaN(n));
      filter.id = { $in: idList };
    }

    if (category && category !== "All") {
      filter.category = category;
    }

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { location: { $regex: search, $options: "i" } },
        { deity: { $regex: search, $options: "i" } },
      ];
    }

    const temples = await Temple.find(filter).sort({ id: 1 });
    res.json(temples);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch temples", error: err.message });
  }
}

// GET /api/temples/:id
async function getTempleById(req, res) {
  try {
    const temple = await Temple.findOne({ id: Number(req.params.id) });
    if (!temple) return res.status(404).json({ message: "Temple not found" });
    res.json(temple);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch temple", error: err.message });
  }
}

// PATCH /api/temples/:id/facilities   (admin only)
// body: { facilities: { basicAmenities: { drinkingWaterRo: { status, location } }, ... } }
// Only the categories/fields sent in the body get merged in — you don't
// have to resend all 30 fields every time.
async function updateTempleFacilities(req, res) {
  try {
    const { facilities } = req.body;
    if (!facilities || typeof facilities !== "object") {
      return res.status(400).json({ message: "facilities object is required" });
    }

    const temple = await Temple.findOne({ id: Number(req.params.id) });
    if (!temple) return res.status(404).json({ message: "Temple not found" });

    const current = temple.facilities || {};
    Object.entries(facilities).forEach(([categoryKey, fields]) => {
      current[categoryKey] = { ...current[categoryKey], ...fields };
    });

    temple.facilities = current;
    temple.markModified("facilities"); // required since facilities is Mixed
    await temple.save();

    res.json({ message: "Facilities updated", temple });
  } catch (err) {
    res.status(500).json({ message: "Failed to update facilities", error: err.message });
  }
}

// PATCH /api/temples/:id/contact   (admin only)
// body: { contact: { phone, eoName, eoEmail } }
// Partial update — only the keys sent get overwritten, same merge style
// as facilities so the admin form doesn't need to resend every field.
async function updateTempleContact(req, res) {
  try {
    const { contact } = req.body;
    if (!contact || typeof contact !== "object") {
      return res.status(400).json({ message: "contact object is required" });
    }

    const temple = await Temple.findOne({ id: Number(req.params.id) });
    if (!temple) return res.status(404).json({ message: "Temple not found" });

    temple.contact = { ...(temple.contact ? temple.contact.toObject() : {}), ...contact };
    await temple.save();

    res.json({ message: "Contact updated", temple });
  } catch (err) {
    res.status(500).json({ message: "Failed to update contact", error: err.message });
  }
}

// PATCH /api/temples/:id/pooja   (admin only)
// body: { dailyPooja: [ { name, timing, remarks }, ... ] }
// Replaces the whole list — the admin form edits/adds/removes rows
// locally, then saves the full array in one call.
async function updateTempleDailyPooja(req, res) {
  try {
    const { dailyPooja } = req.body;
    if (!Array.isArray(dailyPooja)) {
      return res.status(400).json({ message: "dailyPooja must be an array" });
    }

    const temple = await Temple.findOne({ id: Number(req.params.id) });
    if (!temple) return res.status(404).json({ message: "Temple not found" });

    temple.dailyPooja = dailyPooja;
    await temple.save();

    res.json({ message: "Daily pooja schedule updated", temple });
  } catch (err) {
    res.status(500).json({ message: "Failed to update daily pooja schedule", error: err.message });
  }
}

// PATCH /api/temples/:id/service-fees   (admin only)
// body: { serviceFees: [ { item, remarks, amount }, ... ] }
// Same full-replace style as dailyPooja.
async function updateTempleServiceFees(req, res) {
  try {
    const { serviceFees } = req.body;
    if (!Array.isArray(serviceFees)) {
      return res.status(400).json({ message: "serviceFees must be an array" });
    }

    const temple = await Temple.findOne({ id: Number(req.params.id) });
    if (!temple) return res.status(404).json({ message: "Temple not found" });

    temple.serviceFees = serviceFees;
    await temple.save();

    res.json({ message: "Service & fee details updated", temple });
  } catch (err) {
    res.status(500).json({ message: "Failed to update service & fee details", error: err.message });
  }
}

// PATCH /api/temples/:id/events   (admin only)
// body: { events: ["Karthigai Deepam - Special Abhishekam", ...] }
// "Special Events" is just a list of strings — full replace.
async function updateTempleEvents(req, res) {
  try {
    const { events } = req.body;
    if (!Array.isArray(events)) {
      return res.status(400).json({ message: "events must be an array" });
    }

    const temple = await Temple.findOne({ id: Number(req.params.id) });
    if (!temple) return res.status(404).json({ message: "Temple not found" });

    temple.events = events;
    await temple.save();

    res.json({ message: "Special events updated", temple });
  } catch (err) {
    res.status(500).json({ message: "Failed to update special events", error: err.message });
  }
}

// PATCH /api/temples/:id/hospitality   (admin only)
// body: { hospitality: { restaurant: [ {name, distance, contact, address, notes, mapsLink}, ... ], ... } }
// Same merge style as facilities: only the categories sent in the body
// get overwritten (send the category's full place list — including any
// new place you're adding — and the other categories are left alone).
async function updateTempleHospitality(req, res) {
  try {
    const { hospitality } = req.body;
    if (!hospitality || typeof hospitality !== "object") {
      return res.status(400).json({ message: "hospitality object is required" });
    }

    const temple = await Temple.findOne({ id: Number(req.params.id) });
    if (!temple) return res.status(404).json({ message: "Temple not found" });

    const current = temple.hospitality || {};
    Object.entries(hospitality).forEach(([categoryKey, places]) => {
      current[categoryKey] = places;
    });

    temple.hospitality = current;
    temple.markModified("hospitality"); // required since hospitality is Mixed
    await temple.save();

    res.json({ message: "Hospitality info updated", temple });
  } catch (err) {
    res.status(500).json({ message: "Failed to update hospitality info", error: err.message });
  }
}

module.exports = {
  getTemples,
  getTempleById,
  updateTempleFacilities,
  updateTempleContact,
  updateTempleDailyPooja,
  updateTempleServiceFees,
  updateTempleEvents,
  updateTempleHospitality,
};