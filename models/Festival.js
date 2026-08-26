const mongoose = require("mongoose");

const festivalSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    dates: [String], // kept as "YYYY-MM-DD" strings, same as festivalDates.js
    templeIds: [Number], // matches Temple.id, not Mongo _id
    description: String,
    icon: String,
  },
  { timestamps: true }
);

module.exports = mongoose.model("Festival", festivalSchema);
