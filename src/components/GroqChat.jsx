import React, { useState, useRef } from "react";
import axios from "axios";

const API_URL = "https://api.groq.com/openai/v1/chat/completions";
const API_KEY = import.meta.env.VITE_GROQ_API_KEY;

const GroqChat = () => {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  const sendMessage = async () => {
    if (!input.trim()) return;

    const userMsg = { role: "user", content: input };
    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    setInput("");
    setLoading(true);

    try {
      const res = await axios.post(
        API_URL,
        {
          messages: updatedMessages,
          model: "llama3-8b-8192",
          temperature: 0.7,
          max_tokens: 1024,
        },
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${API_KEY}`,
          },
        }
      );

      const reply = res.data.choices[0]?.message?.content || "No response";
      setMessages([...updatedMessages, { role: "assistant", content: reply }]);
    } catch (err) {
      console.error("Groq API Error:", err);
      setMessages([
        ...updatedMessages,
        {
          role: "assistant",
          content: "❌ Error contacting Groq API. Check API key or network.",
        },
      ]);
    } finally {
      setLoading(false);
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div style={styles.wrapper}>
      <h2 style={styles.title}>Groq Chat (LLaMA 3)</h2>
      <div style={styles.chatBox}>
        {messages.map((msg, idx) => (
          <div
            key={idx}
            style={{
              ...styles.message,
              background: msg.role === "user" ? "#e0f7fa" : "#ede7f6",
              alignSelf: msg.role === "user" ? "flex-end" : "flex-start",
            }}
          >
            <strong>{msg.role === "user" ? "You" : "AI"}:</strong> {msg.content}
          </div>
        ))}
        {loading && <div style={styles.message}>⏳ AI is typing...</div>}
        <div ref={bottomRef} />
      </div>

      <textarea
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Ask something..."
        rows={2}
        style={styles.textarea}
        disabled={loading}
      />
      <button onClick={sendMessage} disabled={loading || !input.trim()} style={styles.button}>
        Send
      </button>
    </div>
  );
};

const styles = {
  wrapper: {
    maxWidth: "600px",
    margin: "40px auto",
    padding: "20px",
    border: "1px solid #ccc",
    borderRadius: "12px",
    fontFamily: "Arial",
    background: "#fafafa",
  },
  title: {
    textAlign: "center",
    marginBottom: "20px",
  },
  chatBox: {
    minHeight: "300px",
    maxHeight: "400px",
    overflowY: "auto",
    display: "flex",
    flexDirection: "column",
    gap: "10px",
    marginBottom: "10px",
  },
  message: {
    padding: "10px 15px",
    borderRadius: "10px",
    maxWidth: "80%",
  },
  textarea: {
    width: "100%",
    padding: "10px",
    borderRadius: "6px",
    border: "1px solid #aaa",
    resize: "none",
    marginBottom: "10px",
  },
  button: {
    width: "100%",
    padding: "10px",
    borderRadius: "6px",
    background: "#4a90e2",
    color: "#fff",
    border: "none",
    cursor: "pointer",
  },
};

export default GroqChat;
