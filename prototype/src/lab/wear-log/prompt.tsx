const QUESTION = "What are you wearing today?";

type PromptProps = {
  isOpen: boolean;
  onPress: () => void;
};

export function Prompt({ isOpen, onPress }: PromptProps) {
  return (
    <div className="wl-ask">
      <h2 className="wl-ask__text">{QUESTION}</h2>
      <button
        type="button"
        className="wl-ask__mark"
        aria-label="Log what you're wearing"
        aria-expanded={isOpen}
        aria-controls="wl-form-panel"
        onClick={onPress}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 5v14M5 12h14" />
        </svg>
      </button>
    </div>
  );
}
