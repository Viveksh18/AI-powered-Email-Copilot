const express = require("express");
const router = express.Router();
const {
  processOnePendingMail,
  processAllPendingMails,
} = require("../utils/process_pending_mail");

// Process one mail
router.post("/one", async (req, res) => {
  try {
    const result = await processOnePendingMail();
    res.json(result);
  } catch (error) {
    console.error("POST /one error:", error);
    res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message,
    });
  }
});

// Process all pending mails
router.post("/all", async (req, res) => {
  try {
    const result = await processAllPendingMails();
    res.json(result);
  } catch (error) {
    console.error("POST /all error:", error);
    res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message,
    });
  }
});

module.exports = router;
