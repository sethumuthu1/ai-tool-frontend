import React, { useState, useRef, useEffect } from "react";
import { Send } from "lucide-react";
import axios from "axios";
import { useParams } from "react-router-dom";
import "../styles/chat.css";
import { useNavigate } from "react-router-dom";


const ChatWindow = () => {
  const { sessionId: routeSessionId } = useParams();

  const [message, setMessage] = useState("");
  const [chatHistory, setChatHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [sessionId, setSessionId] = useState("");

  const textareaRef = useRef(null);
  const bottomRef = useRef(null);
  const navigate = useNavigate();

  // ✅ Setup sessionId depending on route
  useEffect(() => {
    if (routeSessionId) {
      // Visiting /chat/:sessionId -> use it
      setSessionId(routeSessionId);
      loadSessionMessages(routeSessionId);
    } else {
      // Visiting /chat (from dashboard) -> start fresh
      const newSessionId = crypto.randomUUID();
      setSessionId(newSessionId);
      setChatHistory([]);
      sessionStorage.setItem("sessionId", newSessionId);
    }
  }, [routeSessionId]);

  const loadSessionMessages = async (selectedSessionId) => {
    try {
      const token = localStorage.getItem("token") || sessionStorage.getItem("token");
      const res = await axios.get(`http://localhost:5000/api/chat/session/${selectedSessionId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.data.success) {
        setChatHistory(res.data.messages || []);
      }
    } catch (err) {
      console.error("Failed to load session messages:", err);
    }
  };

  const handleSend = async () => {
    if (!message.trim()) return;

    const newMessages = [...chatHistory, { role: "user", content: message }];
    setChatHistory(newMessages);
    setMessage("");

    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }

    setLoading(true);

    try {
      const token = localStorage.getItem("token") || sessionStorage.getItem("token");
      const res = await axios.post(
        "http://localhost:5000/api/groq",
        { messages: newMessages, session_id: sessionId },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const reply = res.data.reply || "No response from server";

      setTimeout(() => {
        setChatHistory([...newMessages, { role: "assistant", content: reply }]);
        setLoading(false);
        scrollToBottom();
      }, 100);
    } catch (err) {
      console.error("Error:", err);
      setChatHistory([
        ...newMessages,
        { role: "assistant", content: "❌ Failed to contact backend." },
      ]);
      setLoading(false);
      scrollToBottom();
    }
  };

  const scrollToBottom = () => {
    setTimeout(() => {
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }, 100);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleInputChange = (e) => {
    setMessage(e.target.value);
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  };

  return (
    <div className="chat-wrapper">
      <div className="chat-container">
        <div className="chat-body">
          {chatHistory.length === 0 && !loading && (
            <div className="welcome-message">
              <div className="welcome-icon">
                <svg viewBox="0 0 24 24" width="48" height="48" fill="currentColor">
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10
                           10-4.48 10-10S17.52 2 12 2zm0 3c1.66 0
                           3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3
                           1.34-3 3-3zm0 14.2c-2.5 0-4.71-1.28-6-3.22
                           .03-1.99 4-3.08 6-3.08 1.99 0 5.97 1.09
                           6 3.08-1.29 1.94-3.5 3.22-6 3.22z" />
                </svg>
              </div>
              <h2>How can I help you today?</h2>
              <p>Ask me anything or start a conversation</p>
            </div>
          )}

          {chatHistory.map((msg, index) => (
            <div key={index} className={`chat-message ${msg.role}`}>
              <p>{msg.content}</p>
            </div>
          ))}

          {loading && (
            <div className="typing-loader">
              <span></span><span></span><span></span>
              <p>AI is typing...</p>
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        <div className="chat-footer">
          <div className="input-wrapper">
            <textarea
              ref={textareaRef}
              className="input-prompt"
              placeholder="Type your message..."
              value={message}
              onChange={handleInputChange}
              onKeyDown={handleKeyDown}
              disabled={loading}
              rows={1}
              style={{ resize: "none", overflow: "hidden" }}
            />
            <button
              className="send-button"
              onClick={handleSend}
              disabled={loading || !message.trim()}
            >
              <Send size={24} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatWindow;
