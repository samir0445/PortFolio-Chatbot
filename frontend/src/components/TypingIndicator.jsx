import "../styles/message.css";

export default function TypingIndicator() {
  return (
    <div className="message-row bot-row">
        <div className="message-bubble bot-bubble typing-bubble">
          <span className="typing-dot"></span>
          <span className="typing-dot"></span>
          <span className="typing-dot"></span>
        </div>
      </div>
      );
}
