const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const router = express.Router();
const { requireAdmin, requireTempleAccess } = require("../middleware/auth");
const {
  createRequest,
  getTempleRequests,
  updateRequestStatus,
  deleteRequest,
} = require("../controllers/requestController");

// Absolute path + auto-create. multer does NOT create the folder when
// `destination` is a function, so a missing /uploads folder caused an
// ENOENT error on every request that had a photo.
const UPLOAD_DIR = path.join(__dirname, "..", "uploads");
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => {
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `${unique}${path.extname(file.originalname).toLowerCase()}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024, files: 5 }, // 5MB per photo, max 5
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith("image/")) return cb(null, true);
    cb(new Error("Only image files are allowed"));
  },
});

// Wrapper so upload errors (bad field name, too big, not an image...)
// come back as a clear 400 message instead of a generic "Server error".
const uploadPhotos = (req, res, next) => {
  upload.array("photos", 5)(req, res, (err) => {
    if (!err) return next();
    console.error("Upload error:", err);
    const message =
      err.code === "LIMIT_FILE_SIZE"
        ? "Each photo must be 5MB or smaller"
        : err.code === "LIMIT_UNEXPECTED_FILE"
        ? "Too many photos, or wrong field name (expected 'photos', max 5)"
        : err.message || "Photo upload failed";
    res.status(400).json({ message });
  });
};

router.post("/", uploadPhotos, createRequest);

router.get("/:templeId", requireAdmin, requireTempleAccess, getTempleRequests);

router.patch(
  "/:templeId/:requestId/status",
  requireAdmin,
  requireTempleAccess,
  updateRequestStatus
);

router.delete(
  "/:templeId/:requestId",
  requireAdmin,
  requireTempleAccess,
  deleteRequest
);

module.exports = router;
