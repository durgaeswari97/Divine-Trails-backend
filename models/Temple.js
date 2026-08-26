const mongoose = require("mongoose");

// facilities and hospitality keep their nested shape (6 fixed categories,
// but the fields/places inside each category vary per temple), so they're
// stored as Mixed rather than a rigid sub-schema. This matches temples.js
// exactly and needs no migration work if new facility fields are added later.

const openingHoursSchema = new mongoose.Schema(
  {
    morningOpen: String,
    morningClose: String,
    eveningOpen: String,
    eveningClose: String,
  },
  { _id: false }
);

const contactSchema = new mongoose.Schema(
  {
    phone: String,
    eoName: String,
    eoEmail: String,
  },
  { _id: false }
);

const accessibilityScoreSchema = new mongoose.Schema(
  {
    count: Number,
    percent: Number,
  },
  { _id: false }
);

const dailyPoojaSchema = new mongoose.Schema(
  {
    name: String,
    timing: String,
    remarks: { type: String, default: null },
  },
  { _id: false }
);

const serviceFeeSchema = new mongoose.Schema(
  {
    item: String,
    remarks: { type: String, default: null },
    amount: String,
  },
  { _id: false }
);

const templeSchema = new mongoose.Schema(
  {
    // 'id' keeps the same numeric id used across the current frontend
    // (temple.id, templeIds in festivals, etc.) so nothing else has to change.
    id: { type: Number, required: true, unique: true },
    name: { type: String, required: true },
    // Optional localized names — localize() in App.jsx falls back to
    // `name` (English) when these aren't set for a given temple.
    name_ta: String,
    name_hi: String,
    fullName: String,
    location: String,
    address: String,
    deity: String,
    rating: Number,
    category: String,
    image: String,
    lat: Number,
    lng: Number,
    avgVisitDuration: Number,
    openingHours: openingHoursSchema,
    contact: contactSchema,
    hrceManaged: String,
    mapsLink: String,
    sourceUrl: String,
    accessibilityScore: accessibilityScoreSchema,

    // { basicAmenities: { fieldKey: { status, location } }, religiousServices: {...}, ... }
    facilities: { type: mongoose.Schema.Types.Mixed, default: {} },

    events: [String],
    dailyPooja: [dailyPoojaSchema],
    serviceFees: [serviceFeeSchema],

    // { nearestAirport: [ {name, distance, contact, address, notes, mapsLink} ], ... }
    hospitality: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Temple", templeSchema);