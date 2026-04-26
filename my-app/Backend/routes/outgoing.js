const express = require("express");
const router = express.Router();
var jwt = require("jsonwebtoken");
const OutgoingMail = require("../models/outgoing_mail");
const { sendMail } = require("../utils/send_mail");

const JWT_SECRET = process.env.JWT_SECRET;


// ------Test Routes
// router.get("/test", (req, res) => {
//   res.json({ success: true, message: "Outgoing route working" });
// });

// ─── Save Outgoing Mail ───────────────
router.post("/save", async (req, res) => {
  try {
    const mail = await OutgoingMail.create(req.body);
    res.json({ success: true, mail });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ success: false, message: "Internal Server Error" });
  }
});

// ─── Get All Outgoing Mail ────────────
router.get("/all", async (req, res) => {
  try {
    const mails = await OutgoingMail.find();
    res.json({ success: true, mails });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ success: false, message: "Internal Server Error" });
  }
});

// ─── Get Single Mail ─────────────
router.get("/:id", async (req, res) => {
  try {
    const mail = await OutgoingMail.findById(req.params.id);

    if (!mail) {
      return res.status(404).json({ success: false, message: "Mail not found" });
    }

    res.json({ success: true, mail });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ success: false, message: "Internal Server Error" });
  }
});

// ─── Update Outgoing Mail ────────────────
router.put("/update/:id", async (req, res) => {
  try {

    const mail = await OutgoingMail.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    if (!mail) {
      return res.status(404).json({ success: false, message: "Mail not found" });
    }

    res.json({ success: true, mail });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ success: false, message: "Internal Server Error" });
  }
});

// ─── Delete Outgoing Mail ───────────────
router.delete("/delete/:id", async (req, res) => {
  try {

    const mail = await OutgoingMail.findByIdAndDelete(req.params.id);

    if (!mail) {
      return res.status(404).json({ success: false, message: "Mail not found" });
    }

    res.json({ success: true, message: "Mail deleted successfully" });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ success: false, message: "Internal Server Error" });
  }
});

// ─── Send Text Email ──────────
router.post("/send-email", async (req, res) => {
  try {
    const { to, subject, message } = req.body;

    if (!to || !subject || !message) {
      return res.status(400).json({
        success: false,
        message: "to, subject, and message are required",
      });
    }

    const result = await sendMail({ to, subject, text: message });

    if (!result.success) {
      return res.status(500).json({ success: false, message: result.message });
    }

    const mail = await OutgoingMail.create({
  to,
  subject,
  body: message,
  status: "sent",
  date: new Date().toLocaleDateString(),
  time: new Date().toLocaleTimeString(),
});

return res.status(200).json({
  success: true,
  message: "Email sent successfully",
  messageId: result.messageId,
  mail,
});
  } catch (error) {
    console.error("POST /send-email error:", error);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
});

// ─── Send HTML Email ────────
router.post("/send-html-email", async (req, res) => {
  try {
    const { to, subject, html } = req.body;

    if (!to || !subject || !html) {
      return res.status(400).json({
        success: false,
        message: "to, subject, and html are required",
      });
    }

    const result = await sendMail({ to, subject, html });

    if (!result.success) {
      return res.status(500).json({ success: false, message: result.message });
    }

    return res.status(200).json({
      success: true,
      message: "HTML Email sent successfully",
      messageId: result.messageId,
    });
  } catch (error) {
    console.error("POST /send-html-email error:", error);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
});

module.exports = router;