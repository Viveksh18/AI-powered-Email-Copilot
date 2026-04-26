const mongoose = require("mongoose");
const {Schema} = mongoose;

const OutgoingMailSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  to: String,
  subject: String,
  body: String,
  status: String, 
  date: String,
  time: String,
});

module.exports = mongoose.model("outgoing_mail", OutgoingMailSchema);