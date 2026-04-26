import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import "../Styles/Home.css";
import { FaRedo, FaCheck } from "react-icons/fa";

const Home = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const [incomingEmail, setIncomingEmail] = useState(null);
  const [outgoingBody, setOutgoingBody] = useState("");
  const [replyMeta, setReplyMeta] = useState({ subject: "", recipient: "" });
  const [isApproved, setIsApproved] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [noReplyNeeded, setNoReplyNeeded] = useState(false);
  const [mailLabel, setMailLabel] = useState("");
  const [error, setError] = useState("");

  const cleanText = (text) => {
    if (!text) return "";
    return text
      .replace(/<[^>]*>/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 3000);
  };

  useEffect(() => {
    const email = location.state?.selectedEmail;
    if (!email) return;

    setIncomingEmail(email);
    setIsApproved(email.isRead || false);
    setError("");

    // Use already saved DB values first
    setMailLabel(email.label || "");

    if (email.replyBody) {
      setOutgoingBody(email.replyBody);
      setReplyMeta({
        subject: email.replySubject || "",
        recipient: email.replyTo || "",
      });
      setNoReplyNeeded(false);
    } else {
      setOutgoingBody("");
      setReplyMeta({ subject: "", recipient: "" });

      // If mail is ignored type or no stored reply exists, show proper state
      if (
        email.label &&
        [
          "spam",
          "promotions",
          "social",
          "subscriptions",
          "updates",
          "finance",
        ].includes(email.label.toLowerCase())
      ) {
        setNoReplyNeeded(true);
      } else {
        setNoReplyNeeded(false);
      }
    }
  }, [location.state]);

  const generateReply = async (email) => {
    if (!email) return;

    try {
      setGenerating(true);
      setError("");
      setOutgoingBody("");
      setNoReplyNeeded(false);

      const emailText = `From: ${email.from || ""}\nSubject: ${email.subject || ""}\n\n${cleanText(
        email.body || "",
      )}`;

      const response = await fetch("http://127.0.0.1:8000/process-email", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email: emailText }),
      });

      if (!response.ok) {
        throw new Error(`FastAPI error: ${response.status}`);
      }

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.error || "AI model returned failure");
      }

      if (data.classification?.label) {
        setMailLabel(data.classification.label);
      }

      if (data.reply_decision === "True" && data.reply?.body) {
        setOutgoingBody(data.reply.body);
        setReplyMeta({
          subject: data.reply.subject || "",
          recipient: data.reply.recipient_email || "",
        });
        setNoReplyNeeded(false);
      } else {
        setNoReplyNeeded(true);
        setOutgoingBody("");
        setReplyMeta({ subject: "", recipient: "" });
      }
    } catch (err) {
      console.error("Error calling AI model:", err);
      setError("Failed to generate reply.");
      setOutgoingBody("");
      setReplyMeta({ subject: "", recipient: "" });
    } finally {
      setGenerating(false);
    }
  };

  const handleApprove = async () => {
    if (!incomingEmail) return;

    if (!replyMeta.recipient || !replyMeta.subject || !outgoingBody.trim()) {
      setError("Reply email data is incomplete.");
      return;
    }

    try {
      setError("");

      // Step 1: Send the generated reply email
      const sendResponse = await fetch(
        "http://localhost:5000/api/outgoing/send-email",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            to: replyMeta.recipient,
            subject: replyMeta.subject.startsWith("Re:")
              ? replyMeta.subject
              : `Re: ${replyMeta.subject}`,
            message: outgoingBody,
          }),
        },
      );

      const sendJson = await sendResponse.json();

      if (!sendResponse.ok || !sendJson.success) {
        throw new Error(sendJson.message || "Failed to send email");
      }

      // Step 2: Mark incoming mail as approved/read
      const readResponse = await fetch(
        `http://localhost:5000/api/incoming/read/${incomingEmail.id}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
        },
      );

      const readJson = await readResponse.json();

      if (!readResponse.ok || !readJson.success) {
        throw new Error(readJson.message || "Failed to approve mail");
      }

      setIsApproved(true);

      navigate("/history", {
        state: { approvedMailId: incomingEmail.id },
      });
    } catch (error) {
      console.error("Error approving mail:", error);
      setError(error.message || "Failed to send and approve mail.");
    }
  };

  const isHTML = (str) => str && /<\/?[a-z][\s\S]*>/i.test(str);

  return (
    <div className="page">
      <div className="container">
        <div className="input-group1">
          <div className="heading">Incoming Mail</div>

          {incomingEmail && (
            <div className="email-meta">
              <p>
                <strong>From:</strong> {incomingEmail.from}
              </p>
              <p>
                <strong>Subject:</strong> {incomingEmail.subject}
              </p>
              <p>
                <strong>Date:</strong> {incomingEmail.date} at{" "}
                {incomingEmail.time}
              </p>
              {mailLabel && (
                <p>
                  <strong>Type:</strong> {mailLabel}
                </p>
              )}
            </div>
          )}

          {incomingEmail && isHTML(incomingEmail.body) ? (
            <iframe
              className="email-iframe"
              srcDoc={incomingEmail.body}
              title="Incoming Email"
              sandbox=""
            />
          ) : (
            <textarea
              rows="10"
              readOnly
              value={incomingEmail ? incomingEmail.body : ""}
            />
          )}

          <div className="button-group">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => generateReply(incomingEmail)}
              disabled={generating || !incomingEmail}
            >
              <FaCheck style={{ marginRight: "5px" }} />
              {generating ? "Generating..." : "Generate"}
            </button>
          </div>
        </div>

        <div className="input-group2">
          <div className="heading">Outgoing Mail</div>

          {generating && (
            <div className="generating-indicator">
              AI is analyzing and writing reply...
            </div>
          )}

          {!generating && error && (
            <div className="no-reply-message">{error}</div>
          )}

          {!generating && !error && noReplyNeeded && (
            <div className="no-reply-message">
              No reply needed for this email.
            </div>
          )}

          {!generating && !error && !noReplyNeeded && (
            <>
              {replyMeta.recipient && (
                <div className="email-meta">
                  <p>
                    <strong>To:</strong> {replyMeta.recipient}
                  </p>
                  <p>
                    <strong>Subject:</strong> {replyMeta.subject}
                  </p>
                </div>
              )}

              <textarea
                rows="10"
                value={outgoingBody}
                onChange={(e) => setOutgoingBody(e.target.value)}
                placeholder="AI generated reply will appear here..."
              />
            </>
          )}

          <div className="button-group">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => generateReply(incomingEmail)}
              disabled={generating || !incomingEmail}
            >
              <FaRedo style={{ marginRight: "5px" }} />
              {generating ? "Generating..." : "Regenerate"}
            </button>

            <button
              type="button"
              className={`btn btn-primary ${isApproved ? "btn-approved" : ""}`}
              onClick={handleApprove}
              disabled={isApproved || generating || noReplyNeeded}
            >
              <FaCheck style={{ marginRight: "5px" }} />
              {isApproved ? "Approved ✓" : "Approve"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;
