import { IconButton } from "@/ui/icon-button";

const QUESTION = "What are you wearing today?";

function PlusIcon() {
  return (
    <svg viewBox="0 0 20 20" width="100%" height="100%" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <path d="M10 4v12M4 10h12" />
    </svg>
  );
}

type PromptProps = {
  isOpen: boolean;
  onOpen: () => void;
};

export function Prompt({ isOpen, onOpen }: PromptProps) {
  return (
    <div className="wl-ask" style={{ viewTransitionName: "wl-prompt" }}>
      <h2 className="wl-ask__text">{QUESTION}</h2>
      {!isOpen && (
        <IconButton variant="brand" label="Log what you're wearing" onPress={onOpen}>
          <PlusIcon />
        </IconButton>
      )}
    </div>
  );
}
