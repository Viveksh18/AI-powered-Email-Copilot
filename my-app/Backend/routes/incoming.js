const express = require("express");
const router = express.Router();
const IncomingMail = require("../models/incoming_mail");
const { readInbox } = require("../utils/read_mail");

// -----------Save incoming mail------------
router.post("/save", async (req, res) => {
  try {
    const mail = await IncomingMail.create(req.body);
    res.json({ success: true, mail });
  } catch (error) {
    console.error(error.message);
    res.status(500).send("Internal Server Error");
  }
});

// -----------Get all incoming mail------------------
router.get("/all", async (req, res) => {
  try {
    const mails = await IncomingMail.find().sort({ date: -1, createdAt: -1 });
    res.json({ success: true, mails });
  } catch (error) {
    console.error(error.message);
    res.status(500).send("Internal Server Error");
  }
});

// ----------Mark mail as read-----------------
router.put("/read/:id", async (req, res) => {
  try {
    const mail = await IncomingMail.findByIdAndUpdate(
      req.params.id,
      { checked: true },
      { new: true }
    );

    if (!mail) {
      return res.status(404).json({
        success: false,
        message: "Mail not found",
      });
    }

    res.json({ success: true, mail });
  } catch (error) {
    console.error(error.message);
    res.status(500).send("Internal Server Error");
  }
});

// ----------Delete mail-----------------
router.delete("/delete/:id", async (req, res) => {
  try {
    const deletedMail = await IncomingMail.findByIdAndDelete(req.params.id);

    if (!deletedMail) {
      return res.status(404).json({
        success: false,
        message: "Mail not found",
      });
    }

    res.json({ success: true, message: "Mail deleted" });
  } catch (error) {
    console.error(error.message);
    res.status(500).send("Internal Server Error");
  }
});

// ----------Read Mail From Inbox----------
router.get("/inbox", async (req, res) => {
  try {
    const result = await readInbox();

    console.log("readInbox result:", JSON.stringify(result, null, 2));

    if (!result.success) {
      return res.status(500).json(result);
    }

    if (!result.mails || result.mails.length === 0) {
      return res.json({
        success: true,
        message: "Inbox fetched successfully, but no mails found",
        fetched: 0,
        saved: 0,
      });
    }

    let saved = 0;
    const errors = [];

    for (const mail of result.mails) {
      try {
        const dbResult = await IncomingMail.updateOne(
          { uid: mail.uid },
          {
            $setOnInsert: {
              uid: mail.uid,
              from: mail.from || "",
              to: mail.to || "",
              subject: mail.subject || "",
              message: mail.message || "",
              date: mail.date || new Date(),
              processStatus: "pending",
              checked: false,
            },
          },
          { upsert: true }
        );

        if (dbResult.upsertedCount > 0) {
          saved++;
        }
      } catch (err) {
        errors.push(err.message);
      }
    }

    return res.json({
      success: true,
      message: "Inbox fetched successfully",
      fetched: result.mails.length,
      saved,
      errors,
    });
  } catch (error) {
    console.error("GET /inbox error:", error);
    res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message,
    });
  }
});

// Save AI processed result
router.put("/process/:id", async (req, res) => {
  try {
    const { label, tone, reply_decision, reply_subject, reply_body, reply_to } = req.body;

    const mail = await IncomingMail.findByIdAndUpdate(
      req.params.id,
      {
        label,
        tone,
        reply_decision,
        reply_subject,
        reply_body,
        reply_to,
        processStatus: "done",
      },
      { new: true }
    );

    if (!mail) {
      return res.status(404).json({ success: false, message: "Mail not found" });
    }

    res.json({ success: true, mail });
  } catch (error) {
    console.error(error.message);
    res.status(500).send("Internal Server Error");
  }
});

module.exports = router;