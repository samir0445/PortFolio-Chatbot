import "../styles/placeholder.css";

  const DEFAULT_QUESTIONS = [
    "What is Samir's primary tech stack?",
    "Tell me about Samir's featured projects.",
    "What are Samir's work experience and internships?",
    "What is his education background?",
    "How can I contact Samir?"
  ];

  export default function PlaceholderMessage({ onSelectQuestion }) {
    return (
      <div className="placeholder-container">
          <div className="placeholder-badge">Portfolio Assistant</div>
          <h2 className="placeholder-title">How can I help?</h2>
          <p className="placeholder-subtitle">
            Ask anything about Samir Jadhav's engineering skills, projects, and background.
          </p>

          <div className="placeholder-chips">
            {DEFAULT_QUESTIONS.map((q, idx) => (
              <button
                key={idx}
                className="placeholder-chip"
                onClick={() => onSelectQuestion(q)}
              >
                {q}
              </button>
            ))}
          </div>
      </div>
    );
  }
