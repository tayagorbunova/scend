import { useRef } from "react";
import { ColorPicker } from "@/ui/color-picker";
import { useEditorActions, useEditorStore } from "../../../state/editor-provider";
import styles from "./selection-color-picker.module.css";

export function SelectionColorPicker() {
  const texts = useEditorStore((state) => state.texts);
  const interaction = useEditorStore((state) => state.interaction);
  const backgroundColor = useEditorStore((state) => state.backgroundColor);
  const { setTextColor, setBackgroundColor } = useEditorActions();
  const panelRef = useRef<HTMLDivElement>(null);
  const selectedText =
    interaction.kind === "text" ? texts.find((text) => text.id === interaction.id) : undefined;

  function handleTextColorChange(color: string) {
    if (selectedText) {
      setTextColor(selectedText.id, color);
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
          value={backgroundColor}
          onChange={setBackgroundColor}
        />
      )}
    </div>
  );
}
