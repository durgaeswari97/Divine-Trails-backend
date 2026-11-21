const mongoose = require("mongoose");

// Visitor-uploaded photos live in MongoDB instead of on the server's disk.
// Render's free web services have an ephemeral filesystem: every redeploy or
// restart wipes the /uploads folder, which left requests pointing at images
// that no longer existed. MongoDB Atlas is persistent, so the photos survive.
// Served back by GET /uploads/:id (see server.js).
const uploadSchema = new mongoose.Schema(
  {
    data: { type: Buffer, required: true },
    contentType: { type: String, required: true },
    size: { type: Number },
    originalName: { type: String },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Upload", uploadSchema);