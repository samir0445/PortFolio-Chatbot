import ThemeToggle from "./ThemeToggle";

export default function ChatHeader({ theme, toggleTheme }) {
  return (
    <div className="chatbox-header">
      <div className="header-left">
        <div className="header-avatar-wrap">
          <div className="header-avatar">SJ</div>
          <span className="online-indicator"></span>
        </div>
        <div className="header-details">
          <h2 className="header-name">Samir Jadhav</h2>
          <div className="header-status">
            <span className="status-dot"></span>
            <span>We're online</span>
          </div>
        </div>
      </div>

      <div className="header-right">
        <ThemeToggle theme={theme} onToggle={toggleTheme} className="header-theme-btn" />
      </div>
    </div>
  );
}
