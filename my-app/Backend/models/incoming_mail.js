const mongoose = require("mongoose");

const IncomingMailSchema = new mongoose.Schema(
  {
    uid: { type: String, unique: true },
    from: String,
    to: String,
    subject: String,
    message: String,
    date: Date,
    checked: { type: Boolean, default: false },
    processStatus: { type: String, default: "pending" }, 
    label: { type: String, default: null },
    tone: { type: String, default: null },
    reply_decision: { type: String, default: null },
    reply_subject: { type: String, default: null },
    reply_body: { type: String, default: null },
    reply_to: { type: String, default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model("IncomingMail", IncomingMailSchema);



// const mongoose = require("mongoose");

// const IncomingMailSchema = new mongoose.Schema(
//   {
//     uid: { type: Number, unique: true },

//     from: { type: String, default: "" },
//     to: { type: String, default: "" },
//     subject: { type: String, default: "" },
//     message: { type: String, default: "" },
//     date: { type: Date, default: null },

//     processStatus: {
//       type: String,
//       enum: ["pending", "processing", "done", "failed"],
//       default: "pending",
//     },

//     checked: { type: Boolean, default: false },

//     type: { type: String, default: null },   // spam, job, etc.
//     tone: { type: String, default: null },   // Professional, Friendly
//     replyNeeded: { type: Boolean, default: null },

//     processedAt: { type: Date, default: null },
//     errorMessage: { type: String, default: null },
//   },
//   { timestamps: true }
// );

// module.exports = mongoose.model("IncomingMail", IncomingMailSchema);

