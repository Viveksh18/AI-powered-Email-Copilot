const IncomingMail = require("../models/incoming_mail");
const OutgoingMail = require("../models/outgoing_mail");
const { processMailWithAI } = require("./process_mail_ai");
const EmailHistory = require("../models/email_history");

async function processOnePendingMail() {
  const mail = await IncomingMail.findOneAndUpdate(
    { processStatus: "pending" },
    {
      $set: {
        processStatus: "processing",
      },
    },
    {
      new: true,
      sort: { date: 1, createdAt: 1 },
    }
  );

  if (!mail) {
    return {
      success: true,
      message: "No pending mails found",
    };
  }

  try {
    const aiResult = await processMailWithAI(mail);

    const parsed = aiResult.parsed || {};
    const classification = aiResult.classification || {};
    const reply = aiResult.reply || null;
    const replyDecision = aiResult.reply_decision;

    await IncomingMail.findByIdAndUpdate(mail._id, {
      $set: {
        checked: true,
        processStatus: "done",
        type: classification.label || null,
        tone: classification.tone || null,
        replyNeeded: replyDecision === "True",
        aiReply: reply
          ? {
              to: reply.recipient_email || null,
              subject: reply.subject || null,
              body: reply.body || null,
            }
          : {
              to: null,
              subject: null,
              body: null,
            },
        processedAt: new Date(),
        errorMessage: null,
      },
    });

    await IncomingMail.updateOne(
      { _id: mail._id },
      { $set: { checked: true } }
    );

    // Optional: save generated reply into outgoing_mail collection
    if (replyDecision === "True" && reply) {
      await OutgoingMail.create({
        to: reply.recipient_email || mail.from,
        subject: reply.subject || "",
        body: reply.body || "",
        status: "generated",
        date: new Date().toLocaleDateString(),
        time: new Date().toLocaleTimeString(),
      });
    }

    return {
      success: true,
      message: "Mail processed successfully",
      mailId: mail._id,
      label: classification.label || null,
      tone: classification.tone || null,
      replyNeeded: replyDecision === "True",
    };
  } catch (error) {
    await IncomingMail.findByIdAndUpdate(mail._id, {
      $set: {
        processStatus: "failed",
        checked: false,
        errorMessage: error.message,
      },
    });

    return {
      success: false,
      message: error.message,
    };
  }
}

async function processAllPendingMails() {
  const results = [];

  while (true) {
    const pendingMail = await IncomingMail.findOne({ processStatus: "pending" });

    if (!pendingMail) break;

    const result = await processOnePendingMail();
    results.push(result);

    if (!result.success) break;
  }

  return {
    success: true,
    processed: results.length,
    results,
  };
}

module.exports = {
  processOnePendingMail,
  processAllPendingMails,
};