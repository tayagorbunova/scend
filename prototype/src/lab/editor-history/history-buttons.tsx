import { useEffect } from "react";
import { IconButton } from "@/ui/icon-button";
import type { TooltipPlacement } from "@/ui/tooltip-trigger";
import { useEditorActions, useEditorStore } from "@/features/editor/state/editor-provider";
import { setGroupingTime } from "@/features/editor/state/editor-store";
import type { Values } from "../types";
import { RedoIcon, UndoIcon } from "./history-icons";

type HistoryButtonsProps = {
  values: Values;
  variant: "ghost" | "tertiary";
  tooltipPlacement: TooltipPlacement;
};

function sentence(verb: string, step: string | undefined, isNamed: boolean) {
  return step && isNamed ? `${verb} ${step}` : verb;
}

export function HistoryButtons({ values, variant, tooltipPlacement }: HistoryButtonsProps) {
  const undoStep = useEditorStore((state) => state.history.past.at(-1)?.step.label);
  const redoStep = useEditorStore((state) => state.history.future.at(-1)?.step.label);
  const { undo, redo } = useEditorActions();
  const isNamed = values.tooltip === "Names the step";

  return (
    <>
      <IconButton
        variant={variant}
        label={sentence("Undo", undoStep, isNamed)}
        tooltipPlacement={tooltipPlacement}
        isDisabled={undoStep === undefined}
        onPress={undo}
      >
        <UndoIcon />
      </IconButton>
      <IconButton
        variant={variant}
        label={sentence("Redo", redoStep, isNamed)}
        tooltipPlacement={tooltipPlacement}
        isDisabled={redoStep === undefined}
        onPress={redo}
      >
        <RedoIcon />
      </IconButton>
    </>
  );
}

function isTextField(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) {
    return false;
  }

  if (target.isContentEditable || target instanceof HTMLTextAreaElement) {
    return true;
  }

  return target instanceof HTMLInputElement && !["range", "checkbox", "radio", "button", "color"].includes(target.type);
}

function getHistoryCommand(event: KeyboardEvent) {
  if (!(event.metaKey || event.ctrlKey) || event.altKey) {
    return null;
  }

  const key = event.key.toLowerCase();

  if (key === "z") {
    return event.shiftKey ? "redo" : "undo";
  }

  return key === "y" && event.ctrlKey ? "redo" : null;
}

export function useEditorHistory(values: Values, isLocked: boolean) {
  const { undo, redo } = useEditorActions();
  const grouping = Number(values.grouping);

  useEffect(() => setGroupingTime(grouping), [grouping]);

  useEffect(() => {
    if (isLocked) {
      return;
    }

    function handleKeyDown(event: KeyboardEvent) {
      const command = getHistoryCommand(event);

      if (!command || event.defaultPrevented || isTextField(event.target)) {
        return;
      }

      event.preventDefault();

      if (command === "undo") {
        undo();
      } else {
        redo();
      }
    }

    document.addEventListener("keydown", handleKeyDown);

    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isLocked, undo, redo]);
}
