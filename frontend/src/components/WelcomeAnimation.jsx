import { useState, useEffect } from "react";
import ThemeToggle from "./ThemeToggle";
import "../styles/welcome.css";

const FULL_TEXT = "Welcome to Samir Jadhav's Professional RAG Agent";

export default function WelcomeAnimation({ onComplete, theme, toggleTheme }) {
  const [displayedText, setDisplayedText] = useState("");
  const [fadeOut, setFadeOut] = useState(false);

  useEffect(() => {
    let i = 0;
    const interval = setInterval(() => {
      i++;
      setDisplayedText(FULL_TEXT.slice(0, i));
      if (i >= FULL_TEXT.length) {
        clearInterval(interval);
        // Display full message briefly, then start graceful fadeout
        setTimeout(() => setFadeOut(true), 1200);
        setTimeout(() => onComplete(), 2000);
      }
    }, 45);

    return () => clearInterval(interval);
  }, [onComplete]);

  return (
    <div className={`welcome-overlay welcome-${theme} ${fadeOut ? "fade-out" : ""}`}>
      {/* Top right theme toggle */}
      <div className="welcome-theme-toggle-wrap">
        <ThemeToggle theme={theme} onToggle={toggleTheme} className="welcome-theme-btn" />
      </div>

      <div className="welcome-card">
        <div className="welcome-badge">
          <span className="welcome-pulse"></span>
          AI Agent Portfolio
        </div>
        <h1 className="welcome-text">
          {displayedText}
          <span className="cursor-blink">|</span>
        </h1>
        <p className="welcome-subtext">
          Powered by FastAPI, Qdrant Vector DB &amp; Groq
        </p>
        <button className="skip-btn" onClick={onComplete} title="Skip introduction">
          Enter Chat &rarr;
        </button>
      </div>
    </div>
  );
}
