const mongoose = require("mongoose");

const adminSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true },
    passwordHash: { type: String, required: true },
    role: {
      type: String,
      enum: ["superAdmin", "templeAdmin"],
      default: "templeAdmin",
      required: true,
    },
    templeIds: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Temple",
      },
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model("Admin", adminSchema);