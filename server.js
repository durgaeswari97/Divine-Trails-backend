require("dotenv").config();
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const connectDB = require("./config/db");
const Upload = require("./models/Upload");

const templeRoutes = require("./routes/temples");
const festivalRoutes = require("./routes/festivals");
const feedbackRoutes = require("./routes/feedback");
const authRoutes = require("./routes/auth");
const requestRoutes = require("./routes/requests");

const app = express();

connectDB();

app.use(
  cors({
    origin: (process.env.CLIENT_ORIGIN || "http://localhost:5173").split(","),
  })
);
app.use(express.json());

app.get("/api/health", (req, res) => res.json({ status: "ok" }));

app.use("/api/temples", templeRoutes);
app.use("/api/festivals", festivalRoutes);
app.use("/api/feedback", feedbackRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/requests", requestRoutes);
// Serves visitor photos stored in MongoDB (see models/Upload.js).
// URLs look like /uploads/<id>, same shape as before, so the frontend
// needs no change.
app.get("/uploads/:id", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ message: "Image not found" });
    }
    const photo = await Upload.findById(req.params.id).select("data contentType");
    if (!photo) return res.status(404).json({ message: "Image not found" });

    res.set("Content-Type", photo.contentType);
    res.set("X-Content-Type-Options", "nosniff");
    res.set("Cache-Control", "public, max-age=31536000, immutable");
    res.send(photo.data);
  } catch (err) {
    next(err);
  }
});

// Basic 404 + error handlers so failures return JSON instead of hanging
// IMPORTANT: these must stay LAST — anything registered after them is
// unreachable, since the 404 handler catches every request that didn't
// already match a route above it.
app.use((req, res) => res.status(404).json({ message: "Route not found" }));
app.use((err, req, res, next) => {
  console.error("ERROR:", err);
  const status = err.status || err.statusCode || 500;
  res.status(status).json({ message: err.message || "Server error" });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));