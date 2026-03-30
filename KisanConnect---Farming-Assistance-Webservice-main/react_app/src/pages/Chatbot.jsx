import React, { useEffect, useMemo, useState } from "react";
import Cookies from "js-cookie";
import axios from "axios";
import { API_BASE_URL } from "../config";
import "./Chatbot.css";

const Chatbot = () => {
  const token = Cookies.get("token");
  const authHeader = useMemo(() => {
    if (!token) return {};
    return { Authorization: `Token ${token}` };
  }, [token]);

  const [messages, setMessages] = useState([]);
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const loadChat = async () => {
    setError("");
    try {
      const res = await axios.get(`${API_BASE_URL}/chatbot/`, {
        headers: authHeader,
      });
      setMessages(res.data || []);
    } catch (e) {
      setError("Failed to load chat history.");
    }
  };

  useEffect(() => {
    loadChat();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const sendMessage = async () => {
    const q = question.trim();
    if (!q) return;

    setLoading(true);
    setError("");

    try {
      const res = await axios.post(
        `${API_BASE_URL}/chatbot/`,
        { question: q },
        { headers: { ...authHeader, "Content-Type": "application/json" } }
      );
      // res.data includes {query, answer, created_at, ...}
      setMessages((prev) => [...prev, res.data]);
      setQuestion("");
    } catch (e) {
      if (e.response?.data) setError(typeof e.response.data === "string" ? e.response.data : JSON.stringify(e.response.data));
      else setError("Failed to send message.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="chat-page">
      <div className="chat-container">
        <h2 className="chat-title">Chatbot</h2>

        {error && <div className="chat-error">{error}</div>}

        <div className="chat-history">
          {messages.length === 0 ? (
            <div className="chat-empty">Ask a question for Farmer/Customer help.</div>
          ) : (
            messages.map((m) => (
              <div className="chat-message" key={m.id}>
                <div className="chat-meta">You: {m.query}</div>
                <div className="chat-answer">Bot: {m.answer}</div>
                {m.created_at && <div className="chat-time">{m.created_at}</div>}
              </div>
            ))
          )}
        </div>

        <div className="chat-composer">
          <input
            className="chat-input"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Type your query..."
            onKeyDown={(e) => {
              if (e.key === "Enter") sendMessage();
            }}
            disabled={loading}
          />
          <button className="chat-send-button" onClick={sendMessage} disabled={loading}>
            {loading ? "Sending..." : "Send"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Chatbot;

