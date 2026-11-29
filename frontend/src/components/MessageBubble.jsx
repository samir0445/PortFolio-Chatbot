import "../styles/message.css";

export default function MessageBubble({ role, content, timestamp }) {
  const isUser = role === "user";

  // Format line breaks and bullet items cleanly
  const renderFormattedContent = (text) => {
    if (!text) return null;
    const lines = text.split("\n");
    return lines.map((line, idx) => {
      const trimmed = line.trim();
      if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
        return (
          <li key={idx} className="bubble-list-item">
            {trimmed.substring(2)}
          </li>
        );
      }
      return (
        <p key={idx} className="bubble-paragraph">
          {line}
        </p>
      );
    });
  };

  return (
    <div className={`message-row ${isUser ? "user-row" : "bot-row"}`}>
      <div className={`message-bubble ${isUser ? "user-bubble" : "bot-bubble"}`}>
        <div className="bubble-content">
          {renderFormattedContent(content)}
        </div>

        <div className="bubble-meta">
          <span className="bubble-time">{timestamp}</span>
          {isUser && (
            <svg
              className="bubble-check"
              viewBox="0 0 16 15"
              width="14"
              height="14"
              fill="currentColor"
            >
              <path d="M15.01 3.316l-.478-.372a.365.365 0 0 0-.51.063L8.666 9.879a.32.32 0 0 1-.484.033l-.358-.325a.319.319 0 0 0-.484.032l-.378.483a.418.418 0 0 0 .036.541l1.32 1.266c.143.14.361.125.484-.033l6.272-8.048a.366.366 0 0 0-.064-.512zm-4.1 0l-.478-.372a.365.365 0 0 0-.51.063L4.566 9.879a.32.32 0 0 1-.484.033L1.891 7.769a.366.366 0 0 0-.515.006l-.423.433a.364.364 0 0 0 .006.514l3.258 3.185c.143.14.361.125.484-.033l6.272-8.048a.365.365 0 0 0-.063-.512z" />
            </svg>
          )}
        </div>
      </div>
    </div>
  );
}
