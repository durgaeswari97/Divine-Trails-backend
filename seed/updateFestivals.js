// Run: npm run update-festivals
// Syncs the Festival collection from your (corrected) festivalDates.js —
// upserts every festival by name, and removes any festival from the DB
// that no longer exists in the file. Does NOT touch Temple or Admin data.

require("dotenv").config();
const path = require("path");
const { pathToFileURL } = require("url");
const connectDB = require("../config/db");
const Festival = require("../models/Festival");

const FESTIVALS_PATH = path.join(__dirname, "../../Frontend/my-app/src/festivalDates.js");

async function updateFestivals() {
  await connectDB();

  const festivalsModule = await import(pathToFileURL(FESTIVALS_PATH).href);
  const { festivalDates } = festivalsModule;

  console.log(`Found ${festivalDates.length} festivals in festivalDates.js`);

  let updated = 0;
  for (const festival of festivalDates) {
    await Festival.findOneAndUpdate(
      { name: festival.name },
      {
        name: festival.name,
        dates: festival.dates,
        templeIds: festival.templeIds,
        description: festival.description,
        icon: festival.icon,
      },
      { upsert: true, new: true }
    );
    updated += 1;
  }
  console.log(`Upserted ${updated} festivals.`);

  // Remove festivals that were deleted from the file entirely
  const currentNames = festivalDates.map((f) => f.name);
  const removed = await Festival.deleteMany({ name: { $nin: currentNames } });
  if (removed.deletedCount > 0) {
    console.log(`Removed ${removed.deletedCount} festival(s) no longer in the file.`);
  }

  console.log("Festival sync complete. Temple data was not touched.");
  process.exit(0);
}

updateFestivals().catch((err) => {
  console.error("Festival sync failed:", err);
  process.exit(1);
});
