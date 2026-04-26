import { useEffect, useRef } from "react";

const useMailProcessor = () => {
  const isProcessing = useRef(false);

  const processAllMails = async () => {
    if (isProcessing.current) return;
    isProcessing.current = true;

    try {
      // Step 1: Fetch all mails from DB
      const response = await fetch("http://localhost:5000/api/incoming/all");
      const json = await response.json();

      if (!json.success) return;

      // Step 2: Filter only unprocessed mails
      const unprocessed = json.mails.filter(
        (mail) => mail.processStatus === "pending" || !mail.processStatus
      );

      if (unprocessed.length === 0) {
        console.log("All mails already processed.");
        return;
      }

      console.log(`Processing ${unprocessed.length} mails in background...`);

      // Step 3: Process each mail one by one
      for (const mail of unprocessed) {
        try {
          // Call your AI model
          const aiResponse = await fetch("http://127.0.0.1:8000/process-email", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              email: `From: ${mail.from}\nSubject: ${mail.subject || ""}\n\n${mail.message || ""}`,
            }),
          });

          const aiData = await aiResponse.json();

          if (aiData.success) {
            // Step 4: Save AI result back to DB
            await fetch(`http://localhost:5000/api/incoming/process/${mail._id}`, {
              method: "PUT",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                label: aiData.classification?.label || "work",
                tone: aiData.classification?.tone || "",
                reply_decision: aiData.reply_decision || "False",
                reply_subject: aiData.reply?.subject || "",
                reply_body: aiData.reply?.body || "",
                reply_to: aiData.reply?.recipient_email || "",
              }),
            });

            console.log(`✓ Processed: ${mail.subject}`);
          }
        } catch (err) {
          console.error(`✗ Failed to process mail: ${mail.subject}`, err);
          // Continue to next mail even if one fails
        }
      }

      console.log("Background processing complete.");
    } catch (error) {
      console.error("Background processor error:", error);
    } finally {
      isProcessing.current = false;
    }
  };

  useEffect(() => {
    processAllMails();

    const interval = setInterval(processAllMails, 2 * 60 * 1000);

    return () => clearInterval(interval); 
  }, []);
};

export default useMailProcessor;