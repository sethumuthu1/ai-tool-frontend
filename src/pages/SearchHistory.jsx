import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const ChatHistoryTable = () => {
  const [sessions, setSessions] = useState([]);
  const token = localStorage.getItem("token");
  const navigate = useNavigate();

  useEffect(() => {
    const fetchSessionsWithPreviews = async () => {
      try {
        // Step 1: Get all sessions
        const res = await axios.get("http://localhost:5000/api/chat/sessions", {
          headers: { Authorization: `Bearer ${token}` },
        });

        const sessions = res.data.sessions || res.data;

        // Step 2: Fetch the first user message for each session
        const sessionsWithPreview = await Promise.all(
          sessions.map(async (session) => {
            try {
              const sessionId = session.session_id || session.id;
              const detailRes = await axios.get(
                `http://localhost:5000/api/chat/session/${sessionId}`,
                {
                  headers: { Authorization: `Bearer ${token}` },
                }
              );

              const messages = detailRes.data.messages || [];
              const firstUserMessage = messages.find((msg) => msg.role === "user");

              const preview = firstUserMessage
                ? truncateText(firstUserMessage.content, 15)
                : "—";

              return {
                ...session,
                preview,
              };
            } catch (err) {
              console.error("Error fetching session details:", err);
              return {
                ...session,
                preview: "—",
              };
            }
          })
        );

        setSessions(sessionsWithPreview);
      } catch (err) {
        console.error("Error fetching sessions:", err);
      }
    };

    fetchSessionsWithPreviews();
  }, []);

  const handleSessionClick = (sessionId) => {
    navigate(`/chat/${sessionId}`);
  };

  const truncateText = (text, wordLimit = 12) => {
    const words = text.trim().split(/\s+/);
    return words.length > wordLimit
      ? words.slice(0, wordLimit).join(" ") + "..."
      : words.join(" ");
  };

  return (
    <div className="chat-history-table" style={{ padding: "1.5rem" }}>
      <h2 style={{ marginBottom: "1rem" }}>Chat History</h2>
      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr>
            <th style={thStyle}>Session ID</th>
            <th style={thStyle}>Last Updated</th>
            <th style={thStyle}>Preview</th>
          </tr>
        </thead>
        <tbody>
          {sessions.map((session, index) => (
            <tr
              key={session.session_id || session.id || index}
              onClick={() => handleSessionClick(session.session_id || session.id)}
              style={rowStyle}
            >
              <td style={tdStyle}>{session.session_id || session.id}</td>
              <td style={tdStyle}>
                {new Date(
                  session.last_updated || session.updatedAt
                ).toLocaleString()}
              </td>
              <td style={tdStyle}>{session.preview || "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

// Basic inline styles (you can move these to CSS)
const thStyle = {
  borderBottom: "2px solid #ccc",
  padding: "10px",
  textAlign: "left",
  fontWeight: "bold",
  backgroundColor: "#2c2c2cff",
};

const tdStyle = {
  borderBottom: "1px solid #eee",
  padding: "10px",
  cursor: "pointer",
};

const rowStyle = {
  transition: "background 0.2s",
};

export default ChatHistoryTable;
