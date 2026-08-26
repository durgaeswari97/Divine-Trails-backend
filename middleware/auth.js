const jwt = require("jsonwebtoken");
const Temple = require("../models/Temple");

// Protects routes like PATCH /api/temples/:id/facilities.
// Frontend must send: Authorization: Bearer <token>
function requireAdmin(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;

  if (!token) {
    return res.status(401).json({ message: "No token provided" });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.admin = decoded; // { id, email, role, templeIds }
    next();
  } catch (err) {
    return res.status(401).json({ message: "Invalid or expired token" });
  }
}

// Use AFTER requireAdmin on any route that has a :id / :templeId param
// (e.g. PATCH /api/temples/:id/facilities, GET/PATCH /api/requests/:templeId).
// superAdmin passes through automatically; templeAdmin only passes if that
// temple is in their templeIds list. This is the real security check — a
// templeAdmin could otherwise just call the API directly with another
// temple's id even if the frontend UI hides the option.
//
// IMPORTANT: Admin.templeIds stores Temple Mongo _id (ObjectId refs), but
// some routes (e.g. /api/requests/:templeId) use Temple's numeric `id`
// field in the URL, not the Mongo _id (see Request.js model comment).
// A plain string compare between the two would never match for a
// templeAdmin, even when they ARE assigned to that temple. To handle
// both cases: if the param doesn't match any templeId directly (ObjectId
// route), we look up the Temple by its numeric id and compare its Mongo
// _id instead (numeric-id route, e.g. requests).
async function requireTempleAccess(req, res, next) {
  const { role, templeIds } = req.admin || {};
  const templeId = req.params.id || req.params.templeId;

  if (role === "superAdmin") {
    return next();
  }

  const templeIdStrings = (templeIds || []).map((t) => t.toString());

  // Case 1: route uses the Temple's Mongo _id directly (e.g. /api/temples/:id/...)
  if (templeIdStrings.includes(templeId)) {
    return next();
  }

  // Case 2: route uses Temple's numeric `id` field (e.g. /api/requests/:templeId)
  // Resolve it to the matching Temple's Mongo _id and compare against that.
  if (/^\d+$/.test(templeId)) {
    try {
      const temple = await Temple.findOne({ id: Number(templeId) }).select("_id");
      if (temple && templeIdStrings.includes(temple._id.toString())) {
        return next();
      }
    } catch (err) {
      return res.status(500).json({ message: "Failed to verify temple access", error: err.message });
    }
  }

  return res.status(403).json({ message: "Not authorized for this temple" });
}

module.exports = { requireAdmin, requireTempleAccess };