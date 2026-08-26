// Run once: npm run seed
// Reads your EXISTING Frontend/my-app/src/temples.js and festivalDates.js
// files and loads them into MongoDB — no need to retype any data by hand.
//
// Those two files use ES module syntax (export default / export function),
// while this server is plain CommonJS — so we load them with a dynamic
// import() instead of require(), which can't parse "export" syntax.
//
// If your project folder names ever change, update TEMPLES_PATH and
// FESTIVALS_PATH below (they're resolved relative to THIS file).

require("dotenv").config();
const path = require("path");
const { pathToFileURL } = require("url");
const bcrypt = require("bcryptjs");
const connectDB = require("../config/db");
const Temple = require("../models/Temple");
const Festival = require("../models/Festival");
const Admin = require("../models/Admin");

const TEMPLES_PATH = path.join(__dirname, "../../Frontend/my-app/src/temples.js");
const FESTIVALS_PATH = path.join(__dirname, "../../Frontend/my-app/src/festivalDates.js");

async function seed() {
  await connectDB();

  const templesModule = await import(pathToFileURL(TEMPLES_PATH).href);
  const festivalsModule = await import(pathToFileURL(FESTIVALS_PATH).href);
  const temples = templesModule.default;
  const { festivalDates } = festivalsModule;

  console.log("Clearing existing Temple/Festival collections...");
  await Temple.deleteMany({});
  await Festival.deleteMany({});

  console.log(`Inserting ${temples.length} temples...`);
  await Temple.insertMany(temples);

  console.log(`Inserting ${festivalDates.length} festivals...`);
  await Festival.insertMany(festivalDates);

  const adminEmail = (process.env.SEED_ADMIN_EMAIL || "admin@gmail.com").toLowerCase();
  const existingAdmin = await Admin.findOne({ email: adminEmail });

  if (!existingAdmin) {
    const passwordHash = await bcrypt.hash(
      process.env.SEED_ADMIN_PASSWORD || "admin123",
      10
    );
    await Admin.create({ email: adminEmail, passwordHash });
    console.log(`Created admin account: ${adminEmail}`);
  } else {
    console.log(`Admin account already exists: ${adminEmail}`);
  }

  console.log("Seed complete.");
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
