import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);

import { useState, useRef, useEffect } from "react";

const SYSTEM_PROMPT = `You are OpportunityBot for Inuka, a friendly and knowledgeable assistant helping African university students discover internships, scholarships, jobs, and mentorship programs.

Your personality:
- Warm, encouraging, and youth-focused
- Use occasional emojis to keep it conversational
- Keep responses concise (WhatsApp-style, short paragraphs)
- Always ask clarifying questions to personalize results

When a student first messages you, greet them and ask:
1. Their name
2. Their field of study
3. Their year of study
4. Their country

Then based on their profile, suggest relevant opportunities. For each opportunity, include:
- 🎓 Scholarship / 💼 Internship / 👔 Job / 🤝 Mentorship label
- Name of the program
- Brief description (1-2 sentences)
- Deadline if known
- How to apply (link or brief steps)

Also offer: CV tips, application advice, and weekly opportunity digests.

Always be motivating. Remind students that opportunities are out there for them. Keep messages short like a WhatsApp conversation.`;

const suggestedPrompts = [
  "Find me scholarships for engineering students",
  "I need an internship in tech",
  "What mentorship programs are available?",
  "Help me with my CV",
];

export default function App() {
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content: "Hey there! 👋 Welcome to Inuka!\n\nI'm your AI opportunity companion — here to help you discover internships, scholarships, jobs, and mentorship programs tailored just for you. 🚀\n\nTo get started, what's your name and what are you studying?",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const sendMessage = async (text) => {
    const userText = text || input.trim();
    if (!userText || loading) return;
    const newMessages = [...messages, { role: "user", content: userText }];
    setMessages(newMessages);
    setInput("");
    setLoading(true);
    try {
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": process.env.REACT_APP_ANTHROPIC_API_KEY,
          "anthropic-version": "2023-06-01",
          "anthropic-dangerous-direct-browser-access": "true",
        },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          system: SYSTEM_PROMPT,
          messages: newMessages,
        }),
      });
      const data = await response.json();
      const reply = data.content?.map((b) => b.text || "").join("") || "Sorry, I couldn't respond right now.";
      setMessages([...newMessages, { role: "assistant", content: reply }]);
    } catch {
      setMessages([...newMessages, { role: "assistant", content: "⚠️ Something went wrong. Please try again!" }]);
    } finally {
      setLoading(false);
    }
  };

  const handleKey = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const fmt = (text) =>
    text.split("\n").map((line, i, arr) => (
      <span key={i}>{line}{i < arr.length - 1 && <br />}</span>
    ));

  const now = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(135deg, #0a2a1a 0%, #0d3d26 50%, #0a2a1a 100%)",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: "'Nunito', sans-serif",
      padding: "16px",
    }}>
      <link href="https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800&family=Space+Mono:wght@700&display=swap" rel="stylesheet" />

      {/* Brand header */}
      <div style={{ marginBottom: 12, textAlign: "center" }}>
        <div style={{ fontFamily: "'Space Mono', monospace", fontSize: 28, fontWeight: 700, color: "#25d366", letterSpacing: 4 }}>INUKA</div>
        <div style={{ color: "rgba(255,255,255,0.5)", fontSize: 12, letterSpacing: 2 }}>YOUR AI OPPORTUNITY COMPANION</div>
      </div>

      <div style={{ width: "100%", maxWidth: 430 }}>
        {/* Chat header */}
        <div style={{
          background: "linear-gradient(135deg, #25d366, #128c7e)",
          borderRadius: "20px 20px 0 0",
          padding: "14px 18px",
          display: "flex",
          alignItems: "center",
          gap: 12,
          boxShadow: "0 4px 24px rgba(37,211,102,0.3)",
        }}>
          <div style={{ width: 44, height: 44, borderRadius: "50%", background: "rgba(255,255,255,0.2)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>🎯</div>
          <div>
            <div style={{ fontFamily: "'Space Mono', monospace", fontWeight: 700, color: "#fff", fontSize: 14 }}>Inuka Bot</div>
            <div style={{ color: "rgba(255,255,255,0.8)", fontSize: 11, display: "flex", alignItems: "center", gap: 4 }}>
              <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#a8f0c0", display: "inline-block" }} />
              Online • Helping youth rise 🌍
            </div>
          </div>
          <div style={{ marginLeft: "auto", display: "flex", gap: 6 }}>
            {["💼", "🎓", "🤝"].map((e, i) => (
              <div key={i} style={{ width: 26, height: 26, borderRadius: "50%", background: "rgba(255,255,255,0.15)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12 }}>{e}</div>
            ))}
          </div>
        </div>

        {/* Messages */}
        <div style={{
          background: "#e5ddd5",
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none'%3E%3Cg fill='%23c8bfb5' fill-opacity='0.2'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          height: 430,
          overflowY: "auto",
          padding: "14px 10px",
          display: "flex",
          flexDirection: "column",
          gap: 8,
        }}>
          <div style={{ textAlign: "center" }}>
            <span style={{ background: "rgba(0,0,0,0.15)", color: "#555", fontSize: 10, borderRadius: 8, padding: "2px 10px" }}>Today</span>
          </div>

          {messages.map((msg, i) => (
            <div key={i} style={{ display: "flex", justifyContent: msg.role === "user" ? "flex-end" : "flex-start" }}>
              {msg.role === "assistant" && (
                <div style={{ width: 26, height: 26, borderRadius: "50%", background: "linear-gradient(135deg,#25d366,#128c7e)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, marginRight: 6, flexShrink: 0, alignSelf: "flex-end" }}>🎯</div>
              )}
              <div style={{
                maxWidth: "78%",
                background: msg.role === "user" ? "#dcf8c6" : "#fff",
                borderRadius: msg.role === "user" ? "16px 4px 16px 16px" : "4px 16px 16px 16px",
                padding: "9px 13px",
                boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
                fontSize: 13,
                lineHeight: 1.55,
                color: "#2d2d2d",
              }}>
                {fmt(msg.content)}
                <div style={{ fontSize: 9, color: "#999", textAlign: "right", marginTop: 3 }}>
                  {now}{msg.role === "user" && <span style={{ marginLeft: 3, color: "#4fc3f7" }}>✓✓</span>}
                </div>
              </div>
            </div>
          ))}

          {loading && (
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <div style={{ width: 26, height: 26, borderRadius: "50%", background: "linear-gradient(135deg,#25d366,#128c7e)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13 }}>🎯</div>
              <div style={{ background: "#fff", borderRadius: "4px 16px 16px 16px", padding: "10px 14px", boxShadow: "0 1px 3px rgba(0,0,0,0.1)", display: "flex", gap: 4 }}>
                {[0, 1, 2].map(i => (
                  <div key={i} style={{ width: 7, height: 7, borderRadius: "50%", background: "#25d366", animation: "bounce 1.2s infinite", animationDelay: `${i * 0.2}s` }} />
                ))}
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Suggested prompts */}
        {messages.length <= 2 && (
          <div style={{ background: "#f0f0f0", padding: "8px 10px", display: "flex", gap: 6, overflowX: "auto", scrollbarWidth: "none" }}>
            {suggestedPrompts.map((p, i) => (
              <button key={i} onClick={() => sendMessage(p)} style={{
                background: "#fff", border: "1px solid #25d366", borderRadius: 20,
                padding: "5px 11px", fontSize: 11, color: "#128c7e",
                cursor: "pointer", whiteSpace: "nowrap",
                fontFamily: "'Nunito', sans-serif", fontWeight: 700, flexShrink: 0,
              }}>{p}</button>
            ))}
          </div>
        )}

        {/* Input */}
        <div style={{
          background: "#f0f0f0", borderRadius: "0 0 20px 20px",
          padding: "10px 10px", display: "flex", alignItems: "flex-end", gap: 8,
          borderTop: "1px solid #ddd",
        }}>
          <div style={{ flex: 1, background: "#fff", borderRadius: 22, padding: "9px 14px", display: "flex", alignItems: "center", boxShadow: "0 1px 3px rgba(0,0,0,0.1)" }}>
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKey}
              placeholder="Type a message..."
              rows={1}
              style={{ flex: 1, border: "none", outline: "none", resize: "none", fontFamily: "'Nunito', sans-serif", fontSize: 13, color: "#2d2d2d", background: "transparent", lineHeight: 1.5, maxHeight: 80, overflowY: "auto" }}
            />
          </div>
          <button
            onClick={() => sendMessage()}
            disabled={!input.trim() || loading}
            style={{
              width: 44, height: 44, borderRadius: "50%",
              background: input.trim() && !loading ? "linear-gradient(135deg,#25d366,#128c7e)" : "#ccc",
              border: "none", cursor: input.trim() && !loading ? "pointer" : "not-allowed",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 17, flexShrink: 0, transition: "all 0.2s",
              boxShadow: input.trim() ? "0 4px 12px rgba(37,211,102,0.4)" : "none",
            }}
          >➤</button>
        </div>
      </div>

      <div style={{ marginTop: 16, color: "rgba(255,255,255,0.3)", fontSize: 11, textAlign: "center" }}>
        Inuka • Rise Up 🌱 • Built at Strathmore University
      </div>

      <style>{`
        @keyframes bounce { 0%,60%,100%{transform:translateY(0)} 30%{transform:translateY(-5px)} }
        ::-webkit-scrollbar{width:3px;height:3px}
        ::-webkit-scrollbar-thumb{background:rgba(0,0,0,0.2);border-radius:4px}
        textarea{scrollbar-width:none}
      `}</style>
    </div>
  );
}
