// One-time helper: fills in name_ta and name_hi for each existing temple.
// Run from the `server` folder:   node scripts/addTempleNames.js
//
// Safe to re-run. Edit the maps below if any name needs correcting
// (e.g. Vanabadrakaliamman — verify the exact local spelling).

require("dotenv").config();
const mongoose = require("mongoose");
const Temple = require("../models/Temple");

const TAMIL_NAMES = {
  "6a6ff13c6e086be3729eb749": "மருதமலை முருகன் கோவில்", // Marudamalai Temple
  "6a6ff13c6e086be3729eb74a": "பேரூர் பட்டீஸ்வரர் கோவில்", // Perur Patteeswarar Temple
  "6a6ff13c6e086be3729eb74b": "ஈச்சனாரி விநாயகர் கோவில்", // Eachanari Vinayagar Temple
  "6a6ff13c6e086be3729eb74c": "அனுவாவி சுப்பிரமணிய சுவாமி கோவில்", // Anuvavi Subramanya Temple
  "6a6ff13c6e086be3729eb74d": "கோனியம்மன் கோவில்", // Koniamman Temple
  "6a6ff13c6e086be3729eb74e": "காரமடை அரங்கநாதர் கோவில்", // Karamadai Ranganathar Temple
  "6a6ff13c6e086be3729eb74f": "மாசாணியம்மன் கோவில்", // Masaniamman Temple
  "6a6ff13c6e086be3729eb750": "வனபத்ரகாளியம்மன் கோவில்", // Vanabadrakaliamman Temple — VERIFY spelling
  "6a6ff13c6e086be3729eb751": "கோட்டைமேடு சங்கமேஸ்வரர் கோவில்", // Sangameswarar Temple
  "6a6ff13c6e086be3729eb752": "தர்மலிங்கேஸ்வரர் கோவில்", // Dharmalingeswarar Temple
};

const HINDI_NAMES = {
  "6a6ff13c6e086be3729eb749": "मरुदमलै मुरुगन मंदिर", // Marudamalai Temple
  "6a6ff13c6e086be3729eb74a": "पेरूर पट्टीश्वरर मंदिर", // Perur Patteeswarar Temple
  "6a6ff13c6e086be3729eb74b": "ईचनारी विनायगर मंदिर", // Eachanari Vinayagar Temple
  "6a6ff13c6e086be3729eb74c": "अनुवावी सुब्रमण्य स्वामी मंदिर", // Anuvavi Subramanya Temple
  "6a6ff13c6e086be3729eb74d": "कोनियम्मन मंदिर", // Koniamman Temple
  "6a6ff13c6e086be3729eb74e": "करमदै रंगनाथर मंदिर", // Karamadai Ranganathar Temple
  "6a6ff13c6e086be3729eb74f": "मासानियम्मन मंदिर", // Masaniamman Temple
  "6a6ff13c6e086be3729eb750": "वनभद्रकालियम्मन मंदिर", // Vanabadrakaliamman Temple — VERIFY spelling
  "6a6ff13c6e086be3729eb751": "कोट्टैमेडु संगमेश्वरर मंदिर", // Sangameswarar Temple
  "6a6ff13c6e086be3729eb752": "धर्मलिंगेश्वरर मंदिर", // Dharmalingeswarar Temple
};

async function main() {
  const uri = process.env.MONGO_URI || process.env.MONGODB_URI;
  if (!uri) {
    console.error(
      "No Mongo connection string found in .env (checked MONGO_URI, MONGODB_URI)."
    );
    process.exit(1);
  }
  await mongoose.connect(uri);

  const ids = new Set([
    ...Object.keys(TAMIL_NAMES),
    ...Object.keys(HINDI_NAMES),
  ]);

  for (const id of ids) {
    const update = {};
    if (TAMIL_NAMES[id]) update.name_ta = TAMIL_NAMES[id];
    if (HINDI_NAMES[id]) update.name_hi = HINDI_NAMES[id];

    const temple = await Temple.findByIdAndUpdate(id, update, { new: true });
    if (temple) {
      console.log(
        `Updated: ${temple.name} -> name_ta="${temple.name_ta}", name_hi="${temple.name_hi}"`
      );
    } else {
      console.log(`Skipped: no temple found with _id ${id}`);
    }
  }

  await mongoose.disconnect();
  console.log("\nDone.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});