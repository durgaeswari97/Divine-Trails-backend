const express = require("express");
const router = express.Router();
const { requireAdmin, requireTempleAccess } = require("../middleware/auth");
const {
  getTemples,
  getTempleById,
  updateTempleFacilities,
  updateTempleContact,
  updateTempleDailyPooja,
  updateTempleServiceFees,
  updateTempleEvents,
  updateTempleHospitality,
} = require("../controllers/templeController");

router.get("/", getTemples);
router.get("/:id", getTempleById);

router.patch(
  "/:id/facilities",
  requireAdmin,
  requireTempleAccess,
  updateTempleFacilities
);

router.patch(
  "/:id/contact",
  requireAdmin,
  requireTempleAccess,
  updateTempleContact
);

router.patch(
  "/:id/pooja",
  requireAdmin,
  requireTempleAccess,
  updateTempleDailyPooja
);

router.patch(
  "/:id/service-fees",
  requireAdmin,
  requireTempleAccess,
  updateTempleServiceFees
);

router.patch(
  "/:id/events",
  requireAdmin,
  requireTempleAccess,
  updateTempleEvents
);

router.patch(
  "/:id/hospitality",
  requireAdmin,
  requireTempleAccess,
  updateTempleHospitality
);

module.exports = router;