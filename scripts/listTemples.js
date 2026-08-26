// One-time helper: prints every temple's _id + name.
// Run from the `server` folder:   node scripts/listTemples.js
//
// Copy the _id values you need into scripts/manageAdmin.js's templeIds array.

require("dotenv").config();
const mongoose = require("mongoose");
const Temple = require("../models/Temple");

async function main() {
  const uri = process.env.MONGO_URI || process.env.MONGODB_URI;
  if (!uri) {
    console.error(
      "No Mongo connection string found in .env (checked MONGO_URI, MONGODB_URI). Open server/.env and use whichever variable name is there."
    );
    process.exit(1);
  }
  await mongoose.connect(uri);
  const temples = await Temple.find({}, { name: 1 }).lean();

  console.log(`\nFound ${temples.length} temple(s):\n`);
  temples.forEach((t) => {
    console.log(`_id: ${t._id}   name: ${JSON.stringify(t.name)}`);
  });

  await mongoose.disconnect();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});