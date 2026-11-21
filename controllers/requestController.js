const Request = require("../models/Request");
const Temple = require("../models/Temple");
const mongoose = require("mongoose");
const Upload = require("../models/Upload");
const { sendEmail } = require("../utils/mailer");
const { sendSms } = require("../utils/sms");
const { buildNotification, DENY_REASON_KEYS } = require("../utils/notifyTemplates");

// POST /api/requests   (public — multipart/form-data, up to 5 photos)
// Expects multer to have already run (req.files) and put the rest of the
// fields on req.body. See routes/requests.js for the multer wiring.
async function createRequest(req, res) {
  try {
    const {
      templeId,
      type,
      visitorName,
      visitorMobile,
      visitorEmail,
      language,
      facilityName,
      categoryKey,
      facilityKey,
      facilityLabel,
      message,
    } = req.body;

    if (!templeId || !type || !visitorName || !visitorMobile) {
      return res.status(400).json({
        message: "templeId, type, visitorName, and visitorMobile are required",
      });
    }

    // Save each photo into MongoDB and keep only its URL on the request.
    const savedPhotos = await Promise.all(
      (req.files || []).map((f) =>
        Upload.create({
          data: f.buffer,
          contentType: f.mimetype,
          size: f.size,
          originalName: f.originalname,
        })
      )
    );
    const imageUrls = savedPhotos.map((p) => `/uploads/${p._id}`);

    const request = await Request.create({
      templeId: Number(templeId),
      type,
      visitorName: visitorName.trim(),
      visitorMobile: visitorMobile.trim(),
      visitorEmail: visitorEmail ? visitorEmail.trim() : null,
      language: ["en", "ta", "hi"].includes(language) ? language : "en",
      facilityName,
      categoryKey,
      facilityKey,
      facilityLabel,
      message,
      imageUrls,
    });

    res.status(201).json({ message: "Request submitted", request });
  } catch (err) {
    res.status(500).json({ message: "Failed to submit request", error: err.message });
  }
}

// GET /api/requests/:templeId   (admin only)
async function getTempleRequests(req, res) {
  try {
    const requests = await Request.find({ templeId: Number(req.params.templeId) }).sort({
      createdAt: -1,
    });
    res.json(requests);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch requests", error: err.message });
  }
}

// Picks the temple name in the visitor's submission language — matches
// the same name / name_ta / name_hi convention the frontend's localize()
// helper uses (see App.jsx). Falls back to the English name (or a plain
// "Temple #id" placeholder) if a translated name isn't set on this temple.
function getLocalizedTempleName(temple, language) {
  if (!temple) return null;
  if (language === "ta" && temple.name_ta) return temple.name_ta;
  if (language === "hi" && temple.name_hi) return temple.name_hi;
  return temple.name;
}

// Fires both the SMS and email for a decision. Doesn't throw — a failed
// send shouldn't undo the accept/deny decision that already saved fine.
async function notifyVisitor(request, temple, status, adminNote, reasonKey) {
  const templeName =
    getLocalizedTempleName(temple, request.language) || `Temple #${request.templeId}`;
  const { subject, body } = buildNotification({
    status,
    language: request.language,
    visitorName: request.visitorName,
    templeName,
    adminNote,
    reasonKey,
  });

  const [emailResult, smsResult] = await Promise.all([
    sendEmail(request.visitorEmail, subject, body),
    sendSms(request.visitorMobile, body),
  ]);

  return { emailResult, smsResult };
}

// PATCH /api/requests/:templeId/:requestId/status   (admin only)
// body: { status: "Accepted" | "Denied", adminNote? }
// Saves the decision and responds immediately, then sends the visitor an
// SMS + email (if an email was given) in the background — the admin
// panel's Accept/Deny button no longer has to wait on Gmail SMTP / the
// SMS gateway before it stops spinning.
async function updateRequestStatus(req, res) {
  let request;
  console.time("updateRequestStatus:total");
  try {
    const { status, adminNote, reasonKey } = req.body;
    if (!["Accepted", "Denied", "Pending"].includes(status)) {
      return res.status(400).json({ message: "status must be 'Accepted', 'Denied' or 'Pending'" });
    }

    // A denial must carry an official reason, so the visitor always gets
    // an explanation. "other" needs a written note since the category
    // alone doesn't say anything.
    if (status === "Denied") {
      if (!reasonKey || !DENY_REASON_KEYS.includes(reasonKey)) {
        return res.status(400).json({ message: "A valid reason is required when denying a request" });
      }
      if (reasonKey === "other" && !(adminNote && adminNote.trim())) {
        return res.status(400).json({ message: "Please add a note when the reason is 'Other'" });
      }
    }

    console.time("updateRequestStatus:findOne");
    request = await Request.findOne({
      _id: req.params.requestId,
      templeId: Number(req.params.templeId),
    });
    console.timeEnd("updateRequestStatus:findOne");
    if (!request) return res.status(404).json({ message: "Request not found" });

    request.status = status;
    if (status === "Denied") {
      request.denyReasonKey = reasonKey;
      request.adminNote = adminNote && adminNote.trim() ? adminNote.trim() : null;
    } else if (status === "Pending") {
      // Re-opening a decided request: wipe the earlier decision details.
      request.denyReasonKey = null;
      request.adminNote = null;
      request.notifiedAt = null;
    } else {
      // Accepting (or re-accepting after an earlier denial) clears the old reason.
      request.denyReasonKey = null;
      if (adminNote !== undefined) request.adminNote = adminNote;
    }

    console.time("updateRequestStatus:save");
    await request.save();
    console.timeEnd("updateRequestStatus:save");

    // Respond to the admin panel right away — don't make the Accept/Deny
    // button wait on email/SMS sending.
    res.json({ message: "Request updated", request });
    console.timeEnd("updateRequestStatus:total");
  } catch (err) {
    console.timeEnd("updateRequestStatus:total");
    return res.status(500).json({ message: "Failed to update request", error: err.message });
  }

  // Moving a request back to Pending is an internal correction, so the
  // visitor is not notified.
  if (request.status === "Pending") return;

  // Fire-and-forget: send notifications AFTER the response has already
  // gone out. Any failure here is logged only — the decision is already
  // saved, so we don't want to (and can't, response already sent) fail
  // the request over a slow/broken email or SMS send.
  try {
    const temple = await Temple.findOne({ id: request.templeId });
    const { emailResult, smsResult } = await notifyVisitor(
      request,
      temple,
      request.status,
      request.adminNote,
      request.denyReasonKey
    );

    if (emailResult.sent || smsResult.sent) {
      request.notifiedAt = new Date();
      await request.save();
    }
  } catch (err) {
    console.error("Notification failed for request", request._id, ":", err.message);
  }
}

// DELETE /api/requests/:templeId/:requestId   (admin only)
// Removes the request document and any photos it had uploaded. Used from
// the admin dashboard to clear test/spam/old requests — this is a hard
// delete (no undo), unlike Accept/Deny which just changes status.
async function deleteRequest(req, res) {
  try {
    const request = await Request.findOneAndDelete({
      _id: req.params.requestId,
      templeId: Number(req.params.templeId),
    });
    if (!request) return res.status(404).json({ message: "Request not found" });

    // Best-effort cleanup of the request's photos — a failure here
    // shouldn't fail the whole delete.
    const photoIds = (request.imageUrls || [])
      .map((url) => url.replace(/^\/uploads\//, ""))
      .filter((id) => mongoose.isValidObjectId(id));
    if (photoIds.length > 0) {
      await Upload.deleteMany({ _id: { $in: photoIds } }).catch((err) =>
        console.warn("Could not delete request photos:", err.message)
      );
    }

    res.json({ message: "Request deleted", requestId: request._id });
  } catch (err) {
    res.status(500).json({ message: "Failed to delete request", error: err.message });
  }
}

module.exports = { createRequest, getTempleRequests, updateRequestStatus, deleteRequest };