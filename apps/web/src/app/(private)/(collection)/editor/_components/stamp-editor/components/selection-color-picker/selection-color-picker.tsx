import { useRef } from "react";
import { ColorPicker } from "@/ui/color-picker";
import { useStampEditorStore } from "../../store";
import styles from "./selection-color-picker.module.css";

export default function SelectionColorPicker() {
  const backgroundColor = useStampEditorStore((state) => state.stamp.backgroundColor);
  const selectedText = useStampEditorStore((state) =>
    state.stamp.texts.find(
      (text) => state.selection?.kind === "text" && text.id === state.selection.id,
    ),
  );
  const setBackgroundColor = useStampEditorStore((state) => state.setBackgroundColor);
  const updateText = useStampEditorStore((state) => state.updateText);

  const panelRef = useRef<HTMLDivElement>(null);

  let picker = (
    <ColorPicker
      anchorRef={panelRef}
      placement="left top"
      tooltipPlacement="left"
      label="Background color"
      value={backgroundColor}
      onChange={setBackgroundColor}
    />
  );

  if (selectedText) {
    picker = (
      <ColorPicker
        anchorRef={panelRef}
        placement="left top"
        tooltipPlacement="left"
        label="Text color"
        value={selectedText.fill}
        onChange={(fill) => updateText(selectedText.id, { fill })}
      />
    );
  }

  return (
    <div ref={panelRef} className={styles.panel}>
      {picker}
    </div>
  );
}
