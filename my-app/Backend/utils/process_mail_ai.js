async function processMailWithAI(mail) {
  const rawEmail = `
From: ${mail.from || ""}
To: ${mail.to || ""}
Subject: ${mail.subject || ""}

${mail.message || ""}
  `.trim();

  const response = await fetch("http://127.0.0.1:8000/process-email", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email: rawEmail }),
  });

  const data = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(data.message || "AI processing failed");
  }

  return data;
}

module.exports = { processMailWithAI };