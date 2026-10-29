import { useEffect, useState } from "react";
import { useSearchParams } from "react-router";
import { ControlsPanel } from "./controls-panel";
import { chooseOption, replay, toggleHidden, useLabStore } from "./lab-store";
import { findExploration } from "./registry";
import { useExplorationState } from "./use-exploration";

type ExplorationBarProps = {
  id: string;
  mounted: string[];
  isHidden: boolean;
  onPickExploration: (id: string) => void;
};

function isTyping(target: EventTarget | null) {
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName))
  );
}

function ExplorationBar({ id, mounted, isHidden, onPickExploration }: ExplorationBarProps) {
  const state = useExplorationState(id);
  const [, setSearchParams] = useSearchParams();
  const [isControlsOpen, setIsControlsOpen] = useState(false);
  const isStates = state.exploration.stage.kind === "states";
  const currentIndex = state.options.findIndex((option) => option.id === state.current);
  const currentName = state.options[currentIndex]?.name ?? state.current;

  function choose(optionId: string) {
    chooseOption(id, optionId);

    if (isStates) {
      setSearchParams(
        (params) => {
          params.set("state", optionId);

          return params;
        },
        { replace: true },
      );
    }
  }

  function handleKeyDown(event: KeyboardEvent) {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey || isTyping(event.target)) {
      return;
    }

    const count = state.options.length;
    const digit = Number(event.key);

    if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
      const step = event.key === "ArrowRight" ? 1 : -1;

      choose(state.options[(currentIndex + step + count) % count]!.id);
    } else if (Number.isInteger(digit) && digit >= 1 && digit <= Math.min(count, 9)) {
      choose(state.options[digit - 1]!.id);
    } else if (event.key === "r" || event.key === "R") {
      if (event.repeat) {
        return;
      }

      replay(id);
    } else if (event.key === "h" || event.key === "H") {
      if (event.repeat) {
        return;
      }

      toggleHidden();
    } else {
      return;
    }

    event.preventDefault();
  }

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);

    return () => window.removeEventListener("keydown", handleKeyDown);
  });

  if (isHidden) {
    return null;
  }

  return (
    <div className="lab-flip-bar" data-lab-chrome role="region" aria-label="Exploration switcher">
      {isControlsOpen && (
        <ControlsPanel
          explorationId={id}
          optionName={currentName}
          valuesKey={state.valuesKey}
          controls={state.controls}
          values={state.values}
        />
      )}
      <div className="lab-flip-bar__row">
        {mounted.length > 1 ? (
          <select aria-label="Exploration" value={id} onChange={(event) => onPickExploration(event.target.value)}>
            {mounted.map((mountedId) => (
              <option key={mountedId} value={mountedId}>
                {findExploration(mountedId).title}
              </option>
            ))}
          </select>
        ) : (
          <span className="lab-flip-bar__title">{state.exploration.title}</span>
        )}
        <div className="lab-flip-bar__options" role="group" aria-label={isStates ? "States" : "Versions"}>
          {state.options.map((option, index) => (
            <button
              key={option.id}
              type="button"
              aria-pressed={option.id === state.current}
              onClick={() => choose(option.id)}
            >
              {index < 9 && <kbd>{index + 1}</kbd>} {option.name}
            </button>
          ))}
        </div>
        <button type="button" onClick={() => replay(id)}>
          Replay
        </button>
        <button
          type="button"
          aria-expanded={isControlsOpen}
          aria-controls="lab-controls"
          onClick={() => setIsControlsOpen(!isControlsOpen)}
        >
          Controls
        </button>
        <button type="button" onClick={toggleHidden}>
          Hide
        </button>
      </div>
    </div>
  );
}

export function FlipBar() {
  const store = useLabStore();
  const [pickedId, setPickedId] = useState<string | null>(null);
  const id = pickedId !== null && store.mounted.includes(pickedId) ? pickedId : store.mounted[0];

  if (id === undefined) {
    return null;
  }

  return <ExplorationBar id={id} mounted={store.mounted} isHidden={store.isHidden} onPickExploration={setPickedId} />;
}
