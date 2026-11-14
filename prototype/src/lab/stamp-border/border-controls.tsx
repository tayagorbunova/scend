import { useRef } from "react";
import { Button } from "@/ui/button";
import { ColorPicker } from "@/ui/color-picker";
import { Slider } from "@/ui/slider";
import { useEditorDispatch, useEditorState } from "@/features/editor/state/editor-provider";
import { BORDER_THICKNESS, DEFAULT_BORDER_COLOR } from "./border-layout";
import "./border-controls.css";

export function BorderControls() {
  const { border } = useEditorState();
  const dispatch = useEditorDispatch();
  const rowRef = useRef<HTMLDivElement>(null);

  function handleAdd() {
    dispatch({ type: "addBorder", border: { thickness: BORDER_THICKNESS.default, color: DEFAULT_BORDER_COLOR } });
  }

  if (!border) {
    return (
      <div className="border-controls">
        <Button variant="secondary" onPress={handleAdd}>
          Add border
        </Button>
      </div>
    );
  }

  return (
    <div className="border-controls">
      <Slider
        label="Thickness"
        value={border.thickness}
        minValue={BORDER_THICKNESS.min}
        maxValue={BORDER_THICKNESS.max}
        step={1}
        onChange={(thickness) => dispatch({ type: "setBorderThickness", thickness })}
      />
      <div ref={rowRef} className="border-controls__row">
        <ColorPicker
          triggerRef={rowRef}
          label="Border color"
          value={border.color}
          onChange={(color) => dispatch({ type: "setBorderColor", color })}
        />
        <span>Color</span>
      </div>
      <div className="border-controls__remove">
        <Button variant="secondary" onPress={() => dispatch({ type: "removeBorder" })}>
          Remove border
        </Button>
      </div>
    </div>
  );
}
