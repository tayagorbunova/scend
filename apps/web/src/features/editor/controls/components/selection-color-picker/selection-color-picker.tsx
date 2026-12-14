import { useRef } from "react";
import { ColorPicker } from "@/ui/color-picker";
import { useEditorActions, useEditorStore } from "../../../state/editor-provider";
import { selectSelectedText } from "../../../state/editor-selectors";
import panelStyles from "../../styles/side-panel.module.css";

export function SelectionColorPicker() {
  const selectedText = useEditorStore(selectSelectedText);
  const backgroundColor = useEditorStore((state) => state.backgroundColor);
  const { setTextColor, setBackgroundColor } = useEditorActions();
  const panelRef = useRef<HTMLDivElement>(null);

  function handleTextColorChange(color: string) {
    if (selectedText) {
      setTextColor(selectedText.id, color);
    }
  }

  return (
    <div ref={panelRef} className={panelStyles.panel}>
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
