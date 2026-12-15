import { useEffect, useEffectEvent, useRef, useState } from "react";
import { flushSync } from "react-dom";
import {
  getHistoryCommand,
  type HistoryCommand,
  type HistoryKeyPress,
} from "../helpers/get-history-command";
import { useEditorActions, useEditorStore } from "../state/editor-provider";
import { selectRedoStep, selectUndoStep } from "../state/editor-selectors";

const TEXT_FIELD =
  'textarea, [contenteditable]:not([contenteditable="false"]), input:not([type="range"], [type="checkbox"], [type="radio"])';

const PAST_TENSES: Record<HistoryCommand, string> = { undo: "Undid", redo: "Redid" };

const REPEAT_MARK = " ";

type KeyPress = HistoryKeyPress & Pick<Event, "target" | "preventDefault">;

type Announcement = {
  text: string;
  count: number;
};

function isTextField(target: EventTarget | null) {
  return target instanceof Element && target.matches(TEXT_FIELD);
}

export function useHistoryCommands(isLocked: boolean) {
  const undoStep = useEditorStore(selectUndoStep);
  const redoStep = useEditorStore(selectRedoStep);
  const actions = useEditorActions();
  const undoRef = useRef<HTMLButtonElement>(null);
  const redoRef = useRef<HTMLButtonElement>(null);
  const [announcement, setAnnouncement] = useState<Announcement>({ text: "", count: 0 });

  function run(command: HistoryCommand) {
    const step = command === "undo" ? undoStep : redoStep;
    const [pressed, other] = command === "undo" ? [undoRef, redoRef] : [redoRef, undoRef];
    const hadFocus = document.activeElement === pressed.current;

    if (!step) {
      return;
    }

    flushSync(() => actions[command]());

    if (hadFocus && pressed.current?.disabled) {
      other.current?.focus();
    }

    setAnnouncement((previous) => ({
      text: `${PAST_TENSES[command]} ${step.name}`,
      count: previous.count + 1,
    }));
  }

  function handleKeyDown(event: KeyPress) {
    const command = getHistoryCommand(event);

    if (isLocked || !command || isTextField(event.target)) {
      return;
    }

    event.preventDefault();
    run(command);
  }

  const handleDocumentKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (event.target === document.body) {
      handleKeyDown(event);
    }
  });

  useEffect(() => {
    function listener(event: KeyboardEvent) {
      handleDocumentKeyDown(event);
    }

    document.addEventListener("keydown", listener);

    return () => document.removeEventListener("keydown", listener);
  }, []);

  return {
    undoRef,
    redoRef,
    canUndo: undoStep !== undefined,
    canRedo: redoStep !== undefined,
    announcement:
      announcement.count % 2 === 0 ? announcement.text : announcement.text + REPEAT_MARK,
    run,
    handleKeyDown,
  };
}

export type HistoryCommands = ReturnType<typeof useHistoryCommands>;
