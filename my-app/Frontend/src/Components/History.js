import React, { useEffect, useMemo, useState } from "react";
import "../Styles/History.css";
import { useNavigate, useLocation } from "react-router-dom";

const IGNORED_TYPES = [
  "spam",
  "promotions",
  "social",
  "subscriptions",
  "updates",
  "finance",
];

const REPLY_TYPES = [
  "work",
  "personal",
  "security",
  "education",
  "government",
  "job",
  "travel",
  "health",
];

const getAction = (label, isRead) => {
  if (IGNORED_TYPES.includes(label?.toLowerCase())) return "Deleted";
  return isRead ? "Delivered" : "Undelivered";
};

const TYPE_BADGE = {
  work: "badge-work",
  personal: "badge-personal",
  finance: "badge-finance",
  security: "badge-security",
  education: "badge-education",
  government: "badge-government",
  job: "badge-job",
  travel: "badge-travel",
  health: "badge-health",
  spam: "badge-spam",
  promotions: "badge-promotions",
  social: "badge-social",
  subscriptions: "badge-subscriptions",
  updates: "badge-updates",
};

const ACTION_BADGE = {
  Delivered: "action-delivered",
  Undelivered: "action-undelivered",
  Deleted: "action-deleted",
};

const formatDate = (dateString) => {
  const date = new Date(dateString);
  return date.toLocaleDateString("en-CA");
};

const formatTime = (dateString) => {
  const date = new Date(dateString);
  return date.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
};

let hasFetched = false;
let cachedData = [];

const History = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [data, setData] = useState(cachedData);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [actionFilter, setActionFilter] = useState("");
  const [selectedMail, setSelectedMail] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (hasFetched) return;
    hasFetched = true;

    const syncAndFetch = async () => {
      try {
        // Step 1: Fetch existing data immediately — page loads fast
        const response = await fetch("http://localhost:5000/api/incoming/all");
        const json = await response.json();

        if (json.success) {
          const sorted = json.mails.sort(
            (a, b) =>
              new Date(a.generatedAt || a.createdAt) -
              new Date(b.generatedAt || b.createdAt),
          );

          const formatted = sorted.map((mail, index) => ({
            id: mail._id,
            sn: index + 1,
            date: formatDate(mail.date || mail.createdAt),
            time: formatTime(mail.date || mail.createdAt),
            subject: mail.subject,
            label: mail.label || "work", 
            from: mail.from || "Unknown",
            body: mail.message || "No content",
            isRead: mail.checked || false,
            replyBody: mail.reply_body || "", 
            replySubject: mail.reply_subject || "",
            replyTo: mail.reply_to || "",
          }));

          cachedData = formatted;
          setData(formatted);
          setLoading(false);
        }

        // Step 2: Sync inbox in background — new emails append silently
        const inboxRes = await fetch(
          "http://localhost:5000/api/incoming/inbox",
        );
        const inboxJson = await inboxRes.json();

        if (inboxJson.success && inboxJson.newMails?.length > 0) {
          const newFormatted = inboxJson.newMails.map((mail) => ({
            id: mail._id,
            date: formatDate(mail.date || mail.createdAt),
            time: formatTime(mail.date || mail.createdAt),
            subject: mail.subject,
            label: mail.label || "work",
            from: mail.from || "Unknown",
            body: mail.message || "No content",
            isRead: mail.checked || false,
          }));

          // Append only new mails at the end
          setData((prev) => {
            const existingIds = new Set(prev.map((m) => m.id));
            const trulyNew = newFormatted.filter((m) => !existingIds.has(m.id));
            return [
              ...prev,
              ...trulyNew.map((m, i) => ({ ...m, sn: prev.length + i + 1 })),
            ];
          });
        }
      } catch (error) {
        console.error("Error:", error);
        setLoading(false);
      }
    };

    syncAndFetch();
  }, []);

  useEffect(() => {
    const approvedMailId = location.state?.approvedMailId;
    if (approvedMailId) {
      setData((prev) => {
        const updated = prev.map((mail) =>
          mail.id === approvedMailId ? { ...mail, isRead: true } : mail,
        );
        cachedData = updated;
        return updated;
      });
    }
  }, [location.state]);

  const handleView = (email) => {
    navigate("/home", { state: { selectedEmail: email } });
  };

  const handleDelete = async (id) => {
    try {
      const response = await fetch(
        `http://localhost:5000/api/incoming/delete/${id}`,
        {
          method: "DELETE",
        },
      );

      const json = await response.json();

      if (json.success) {
        setData((prev) => prev.filter((e) => e.id !== id));
      }
    } catch (error) {
      console.error("Error deleting mail:", error);
    }
  };

  const filtered = useMemo(() => {
    return data.filter((e) => {
      const action = getAction(e.label, e.isRead);
      const q = search.toLowerCase();
      const matchSearch =
        !q ||
        e.subject.toLowerCase().includes(q) ||
        e.from.toLowerCase().includes(q);

      return (
        matchSearch &&
        (!typeFilter || e.label === typeFilter) &&
        (!actionFilter || action === actionFilter)
      );
    });
  }, [data, search, typeFilter, actionFilter]);

  return (
    <div className="history-wrapper">
      <div className="history-toolbar">
        <input
          className="history-search"
          type="text"
          placeholder="Search by subject or sender..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select
          className="history-select"
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
        >
          <option value="">All types</option>
          <optgroup label="Reply types">
            {REPLY_TYPES.map((t) => (
              <option key={t} value={t}>
                {t.charAt(0).toUpperCase() + t.slice(1)}
              </option>
            ))}
          </optgroup>
          <optgroup label="Ignored types">
            {IGNORED_TYPES.map((t) => (
              <option key={t} value={t}>
                {t.charAt(0).toUpperCase() + t.slice(1)}
              </option>
            ))}
          </optgroup>
        </select>

        <select
          className="history-select"
          value={actionFilter}
          onChange={(e) => setActionFilter(e.target.value)}
        >
          <option value="">All actions</option>
          <option value="Delivered">Delivered</option>
          <option value="Undelivered">Undelivered</option>
          <option value="Deleted">Deleted</option>
        </select>
      </div>

      <div className="history-table-wrap">
        <table className="history-table">
          <thead>
            <tr>
              <th>Sn No.</th>
              <th>Date</th>
              <th>Time</th>
              <th>Subject</th>
              <th>Mail Type</th>
              <th>Action</th>
              <th>Read Mail</th>
              <th>Delete</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={8} className="history-empty">
                  Loading mails...
                </td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={8} className="history-empty">
                  No emails match your filters.
                </td>
              </tr>
            ) : (
              filtered.map((email, index) => {
                const action = getAction(email.label, email.isRead);
                const isIgnored = IGNORED_TYPES.includes(
                  email.label?.toLowerCase(),
                );

                return (
                  <tr
                    key={email.id}
                    className={`${index % 2 === 0 ? "row-even" : "row-odd"} ${
                      !email.isRead && !isIgnored ? "row-unread" : ""
                    }`}
                  >
                    <td className="cell-sn">{index + 1}</td>
                    <td>{email.date}</td>
                    <td className="cell-time">{email.time}</td>
                    <td className="cell-subject" title={email.subject}>
                      {!email.isRead && !isIgnored && (
                        <span className="unread-dot" />
                      )}
                      {email.subject}
                    </td>
                    <td>
                      <span
                        className={`badge ${TYPE_BADGE[email.label] || "badge-work"}`}
                      >
                        {email.label}
                      </span>
                    </td>
                    <td>
                      <span className={`badge ${ACTION_BADGE[action]}`}>
                        {action}
                      </span>
                    </td>
                    <td>
                      {isIgnored ? (
                        <span className="btn-na">N/A</span>
                      ) : (
                        <button
                          className={`btn-read ${email.isRead ? "btn-read-done" : ""}`}
                          onClick={() => handleView(email)}
                        >
                          {email.isRead ? "Read ✓" : "View"}
                        </button>
                      )}
                    </td>
                    <td>
                      <button
                        className="btn-delete"
                        onClick={() => handleDelete(email.id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {selectedMail && (
        <div className="modal-overlay" onClick={() => setSelectedMail(null)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <h3 className="modal-subject">{selectedMail.subject}</h3>

            <div className="modal-meta">
              <div className="modal-meta-row">
                <span>From</span>
                <span>{selectedMail.from}</span>
              </div>
              <div className="modal-meta-row">
                <span>Date</span>
                <span>
                  {selectedMail.date} at {selectedMail.time}
                </span>
              </div>
              <div className="modal-meta-row">
                <span>Type</span>
                <span className={`badge ${TYPE_BADGE[selectedMail.label]}`}>
                  {selectedMail.label}
                </span>
              </div>
              <div className="modal-meta-row">
                <span>Action</span>
                <span
                  className={`badge ${
                    ACTION_BADGE[
                      getAction(selectedMail.label, selectedMail.isRead)
                    ]
                  }`}
                >
                  {getAction(selectedMail.label, selectedMail.isRead)}
                </span>
              </div>
            </div>

            <p className="modal-body">{selectedMail.body}</p>

            <div className="modal-footer">
              <button
                className="btn-close"
                onClick={() => setSelectedMail(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default History;
