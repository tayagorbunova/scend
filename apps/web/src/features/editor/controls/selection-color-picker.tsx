import { useRef } from "react";
import { ColorPicker } from "@/ui/color-picker";
import { useEditorDispatch, useEditorState } from "../state/editor-provider";
import styles from "./selection-color-picker.module.css";

export function SelectionColorPicker() {
  const state = useEditorState();
  const dispatch = useEditorDispatch();
  const panelRef = useRef<HTMLDivElement>(null);
  const { interaction } = state;
  const selectedText =
    interaction.kind === "text"
      ? state.texts.find((text) => text.id === interaction.id)
      : undefined;

  function handleBackgroundChange(color: string) {
    dispatch({ type: "setBackgroundColor", color });
  }

  function handleTextColorChange(color: string) {
    if (selectedText) {
      dispatch({ type: "setTextColor", id: selectedText.id, color });
    }
  }

  return (
    <div ref={panelRef} className={styles.panel}>
      {selectedText && (
        <ColorPicker
          key="text"
          triggerRef={panelRef}
          placement="left top"
          tooltipPlacement="left"
          label="Text color"
          value={selectedText.fill}
          onChange={handleTextColorChange}
        />
      )}
      {!selectedText && (
        <ColorPicker
          key="background"
          triggerRef={panelRef}
          placement="left top"
          tooltipPlacement="left"
          label="Background color"
          value={state.backgroundColor}
          onChange={handleBackgroundChange}
        />
      )}
    </div>
  );
}
