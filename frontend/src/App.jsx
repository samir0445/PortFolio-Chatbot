import { useState, useCallback, useEffect } from "react";
import WelcomeAnimation from "./components/WelcomeAnimation";
import ChatBox from "./components/ChatBox";
import "./App.css";

function App() {
  const [showWelcome, setShowWelcome] = useState(true);
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem("samir_chat_theme") || "light";
  });

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = prev === "light" ? "dark" : "light";
      localStorage.setItem("samir_chat_theme", next);
      return next;
    });
  }, []);

  const handleWelcomeComplete = useCallback(() => {
    setShowWelcome(false);
  }, []);

  return (
    <div className={`app theme-${theme}`} data-theme={theme}>
      {showWelcome && (
        <WelcomeAnimation
          onComplete={handleWelcomeComplete}
          theme={theme}
          toggleTheme={toggleTheme}
        />
      )}
      {!showWelcome && (
        <ChatBox
          theme={theme}
          toggleTheme={toggleTheme}
        />
      )}
    </div>
  );
}

export default App;
