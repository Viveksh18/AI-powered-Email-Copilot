const { ImapFlow } = require("imapflow");
const { simpleParser } = require("mailparser");

async function readInbox() {
  const client = new ImapFlow({
    host: process.env.IMAP_HOST,
    port: Number(process.env.IMAP_PORT || 993),
    secure: process.env.IMAP_SECURE === "true",
    auth: {
      user: process.env.IMAP_USER,
      pass: process.env.IMAP_PASS,
    },
  });

  try {
    await client.connect();
    await client.mailboxOpen("INBOX");

    const mails = [];

    for await (const msg of client.fetch("1:*", {
      uid: true,
      envelope: true,
      internalDate: true,
      source: true, // important
    })) {
      const parsed = await simpleParser(msg.source);

      mails.push({
        uid: msg.uid,
        subject: msg.envelope?.subject || "",
        from: msg.envelope?.from?.map(x => x.address).join(", ") || "",
        to: msg.envelope?.to?.map(x => x.address).join(", ") || "",
        message: parsed.text || parsed.html || "",
        date: msg.envelope?.date || msg.internalDate,
      });
    }

    return { success: true, mails: mails.reverse() };

  } catch (error) {
    console.error("IMAP read error:", error);
    return { success: false, message: error.message };
  } finally {
    await client.logout().catch(() => {});
  }
}

module.exports = { readInbox };