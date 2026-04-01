
import React, { useState, useRef, useEffect } from 'react';
import './App.css';

interface ChatMessage {
  sender: 'user' | 'bot';
  text: string;
  timestamp: string;
}

const API_URL = 'http://localhost:8000/api/chat';

const SUGGESTIONS = [
  'Restaurant Overview',
  'Show me the menu',
  'Do you have vegan food?',
  'What are your hours?',
];

function App() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const sendMessage = async (text?: string) => {
    const query = text || input;
    if (!query.trim()) return;

    const now = new Date();
    const ts = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    setMessages((prev) => [...prev, { sender: 'user', text: query, timestamp: ts }]);
    setInput('');
    setLoading(true);

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          accept: 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ query }),
      });
      const data = await response.json();
      setMessages((prev) => [
        ...prev,
        {
          sender: 'bot',
          text: data.answer,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          sender: 'bot',
          text: 'Sorry, something went wrong. Please try again.',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') sendMessage();
  };

  return (
    <div className="app">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-icon">🍽️</span>
          <h1 className="brand-name">DineSmart</h1>
        </div>
        <p className="brand-tagline">Your AI-powered restaurant assistant</p>
        <div className="sidebar-info">
          <div className="info-card">
            <span className="info-icon">🕐</span>
            <span>Open 10 AM – 10 PM</span>
          </div>
          <div className="info-card">
            <span className="info-icon">📍</span>
            <span>Dine-in · Takeaway · Delivery</span>
          </div>
          <div className="info-card">
            <span className="info-icon">🍝</span>
            <span>Italian · Asian · Continental</span>
          </div>
        </div>
      </aside>

      {/* Chat Area */}
      <main className="chat-main">
        <div className="chat-header">
          <div className="header-left">
            <div className="header-avatar">🤖</div>
            <div>
              <h2 className="header-title">DineSmart Assistant</h2>
              <span className="header-status">
                <span className="status-dot" /> Online
              </span>
            </div>
          </div>
        </div>

        <div className="chat-body">
          {messages.length === 0 && (
            <div className="welcome-section">
              <div className="welcome-emoji">👋</div>
              <h3 className="welcome-title">Welcome to DineSmart!</h3>
              <p className="welcome-text">
                Ask me anything about our menu, hours, services, or specials.
              </p>
              <div className="suggestions">
                {SUGGESTIONS.map((s) => (
                  <button key={s} className="suggestion-chip" onClick={() => sendMessage(s)}>
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((msg, idx) => (
            <div key={idx} className={`msg-row ${msg.sender}`}>
              {msg.sender === 'bot' && <div className="msg-avatar bot-avatar">🤖</div>}
              <div className={`msg-bubble ${msg.sender}`}>
                <p className="msg-text">{msg.text}</p>
                <span className="msg-time">{msg.timestamp}</span>
              </div>
              {msg.sender === 'user' && <div className="msg-avatar user-avatar">👤</div>}
            </div>
          ))}

          {loading && (
            <div className="msg-row bot">
              <div className="msg-avatar bot-avatar">🤖</div>
              <div className="msg-bubble bot typing-bubble">
                <span className="dot" />
                <span className="dot" />
                <span className="dot" />
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <div className="chat-footer">
          <div className="input-wrapper">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask about our menu, hours, specials…"
              disabled={loading}
              autoFocus
            />
            <button
              className="send-btn"
              onClick={() => sendMessage()}
              disabled={loading || !input.trim()}
              aria-label="Send"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" fill="currentColor" />
              </svg>
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
