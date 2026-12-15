import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { IconButton } from "@/ui/icon-button";
import { VisuallyHidden } from "@/ui/visually-hidden";
import { useEditorActions, useEditorStore } from "@/features/editor/state/editor-provider";
import { setGroupingTime } from "@/features/editor/state/editor-store";
import panelStyles from "@/features/editor/controls/styles/side-panel.module.css";
import { useExploration } from "../use-exploration";
import { findHistoryFixture } from "./history-fixtures";
import { RedoIcon, UndoIcon } from "./history-icons";
import styles from "./history.module.css";

type Command = "undo" | "redo";

type HistoryRailProps = {
  isLocked: boolean;
};

const PAST_TENSE: Record<Command, string> = { undo: "Undid", redo: "Redid" };

function isTextField(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) {
    return false;
  }

  if (target.isContentEditable || target instanceof HTMLTextAreaElement) {
    return true;
  }

  return target instanceof HTMLInputElement && !["range", "checkbox", "radio", "button", "color"].includes(target.type);
}

function getCommand(event: KeyboardEvent): Command | null {
  if (!(event.metaKey || event.ctrlKey) || event.altKey) {
    return null;
  }

  const key = event.key.toLowerCase();

  if (key === "z") {
    return event.shiftKey ? "redo" : "undo";
  }

  return key === "y" && event.ctrlKey ? "redo" : null;
}

export function HistoryRail({ isLocked }: HistoryRailProps) {
  const { current, values } = useExploration("editor-history");
  const undoStep = useEditorStore((state) => state.history.past.at(-1)?.step.label);
  const redoStep = useEditorStore((state) => state.history.future.at(-1)?.step.label);
  const actions = useEditorActions();
  const undoRef = useRef<HTMLButtonElement>(null);
  const redoRef = useRef<HTMLButtonElement>(null);
  const [announcement, setAnnouncement] = useState({ text: "", count: 0 });
  const isNamed = values.tooltip === "Names the step";
  const grouping = Number(values.grouping);
  const focusOnOpen = findHistoryFixture(current).focus;

  function label(verb: string, step: string | undefined) {
    return step && isNamed ? `${verb} ${step}` : verb;
  }

  function run(command: Command) {
    const step = command === "undo" ? undoStep : redoStep;
    const [own, other] = command === "undo" ? [undoRef, redoRef] : [redoRef, undoRef];
    const hadFocus = document.activeElement === own.current;

    if (step === undefined) {
      return;
    }

    flushSync(() => actions[command]());

    if (hadFocus && own.current?.disabled) {
      other.current?.focus();
    }

    setAnnouncement((previous) => ({ text: `${PAST_TENSE[command]} ${step}`, count: previous.count + 1 }));
  }

  useEffect(() => setGroupingTime(grouping), [grouping]);

  useEffect(() => {
    if (isLocked) {
      return;
    }

    function handleKeyDown(event: KeyboardEvent) {
      const command = getCommand(event);

      if (!command || event.defaultPrevented || isTextField(event.target)) {
        return;
      }

      event.preventDefault();
      run(command);
    }

    document.addEventListener("keydown", handleKeyDown);

    return () => document.removeEventListener("keydown", handleKeyDown);
  });

  useEffect(() => {
    if (!focusOnOpen) {
      return;
    }

    const timer = setTimeout(() => {
      document.dispatchEvent(new KeyboardEvent("keydown", { key: "Tab", bubbles: true }));
      (focusOnOpen === "undo" ? undoRef : redoRef).current?.focus();
    }, 100);

    return () => clearTimeout(timer);
  }, [focusOnOpen]);

  return (
    <div className={`${panelStyles.panel} ${styles.column}`}>
      <IconButton
        ref={undoRef}
        variant="ghost"
        label={label("Undo", undoStep)}
        tooltipPlacement="left"
        isDisabled={undoStep === undefined}
        onPress={() => run("undo")}
      >
        <UndoIcon />
      </IconButton>
      <IconButton
        ref={redoRef}
        variant="ghost"
        label={label("Redo", redoStep)}
        tooltipPlacement="left"
        isDisabled={redoStep === undefined}
        onPress={() => run("redo")}
      >
        <RedoIcon />
      </IconButton>
      <VisuallyHidden role="status">{announcement.text + (announcement.count % 2 === 1 ? " " : "")}</VisuallyHidden>
    </div>
  );
}
