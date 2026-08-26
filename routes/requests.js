const express = require("express");
const multer = require("multer");
const path = require("path");
const router = express.Router();
const { requireAdmin, requireTempleAccess } = require("../middleware/auth");
const {
  createRequest,
  getTempleRequests,
  updateRequestStatus,
  deleteRequest,
} = require("../controllers/requestController");

// Photos land in /uploads (served as static files — make sure your main
// server file has app.use("/uploads", express.static("uploads")) already,
// same as whatever serves other uploaded images on this project).
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/"),
  filename: (req, file, cb) => {
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `${unique}${path.extname(file.originalname)}`);
  },
});
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB per photo
});

router.post("/", upload.array("photos", 5), createRequest);

router.get("/:templeId", requireAdmin, requireTempleAccess, getTempleRequests);

// requireTempleAccess reads req.params.id OR req.params.templeId, so this
// route's :templeId param is picked up automatically.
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