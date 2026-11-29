import "../styles/message.css";

export default function SuggestionChips({ suggestions, onSelect, disabled }) {
  if (!suggestions || suggestions.length === 0) return null;

  return (
    <div className="suggestion-chips-container">
      {suggestions.map((item, idx) => (
        <button
          key={idx}
          className="suggestion-chip"
          onClick={() => onSelect(item)}
          disabled={disabled}
        >
          {item}
        </button>
      ))}
    </div>
  );
}
