const mongoose = require("mongoose");

const EmailHistorySchema = new mongoose.Schema({
  emailId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "IncomingMail",
    required: true,
  },
  action: {
    type: String,
    required: true,
  },
  actionDate: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("email_history", EmailHistorySchema);