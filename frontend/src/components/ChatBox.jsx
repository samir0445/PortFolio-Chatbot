import { useState, useRef, useEffect } from "react";
import ChatHeader from "./ChatHeader";
import MessageBubble from "./MessageBubble";
import SuggestionChips from "./SuggestionChips";
import TypingIndicator from "./TypingIndicator";
import InputBar from "./InputBar";
import PlaceholderMessage from "./PlaceholderMessage";
import "../styles/chatbox.css";

const RAW_API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";
const API_URL = RAW_API_URL.replace(/\/+$/, "");

const INITIAL_SUGGESTIONS = [
  "What are Samir's top projects?",
  "What is his tech stack?",
  "Tell me about his internships & experience"
];

const getCurrentTime = () => {
  const now = new Date();
  return now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
};

export default function ChatBox({ theme, toggleTheme }) {
  const [messages, setMessages] = useState([
    {
      id: "initial-bot",
      role: "bot",
      content: "Hello! Welcome to my portfolio chat. What would you like to know about Samir today?",
      timestamp: getCurrentTime()
    }
  ]);
  const [suggestions, setSuggestions] = useState(INITIAL_SUGGESTIONS);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading, suggestions]);

  const handleSend = async (text) => {
    if (!text || isLoading) return;

    const userTime = getCurrentTime();
    const userMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      content: text,
      timestamp: userTime
    };

    setMessages((prev) => [...prev, userMessage]);
    setSuggestions([]); // Clear initial quick chips once user interacts
    setIsLoading(true);

    try {
      const res = await fetch(`${API_URL}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: text }),
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => null);
        throw new Error(errorData?.detail || `Server returned status ${res.status}`);
      }

      const data = await res.json();
      const botMessage = {
        id: `bot-${Date.now()}`,
        role: "bot",
        content: data.answer || "I don't have enough information to answer that.",
        timestamp: getCurrentTime()
      };

      setMessages((prev) => [...prev, botMessage]);
    } catch (err) {
      const errorMessage = {
        id: `bot-err-${Date.now()}`,
        role: "bot",
        content:
          err.message && !err.message.includes("Failed to fetch") && !err.message.includes("NetworkError")
            ? `⚠️ ${err.message}`
            : "⚠️ Unable to reach the server. If this is on Render's free tier, the backend may be waking up (~30s). Please try sending your question again in a moment!",
        timestamp: getCurrentTime()
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={`chatbox-page-canvas ${theme === "dark" ? "canvas-dark" : "canvas-light"}`}>
      <div className={`chatbox-wrapper ${theme === "dark" ? "wrapper-dark" : "wrapper-light"}`}>
        <ChatHeader theme={theme} toggleTheme={toggleTheme} />

        <div className="chatbox-body">
          {messages.length === 1 && (
            <PlaceholderMessage onSelectQuestion={handleSend} />
          )}

          {messages.map((msg) => (
            <MessageBubble
              key={msg.id}
              role={msg.role}
              content={msg.content}
              timestamp={msg.timestamp}
            />
          ))}

          {/* Quick interactive suggestion pills matching user's design */}
          {suggestions.length > 0 && (
            <SuggestionChips
              suggestions={suggestions}
              onSelect={handleSend}
              disabled={isLoading}
            />
          )}

          {isLoading && <TypingIndicator />}
          <div ref={messagesEndRef} />
        </div>

        <InputBar onSend={handleSend} disabled={isLoading} />
      </div>
    </div>
  );
}
