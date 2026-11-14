import { useRef } from "react";
import { Button } from "@/ui/button";
import { ColorPicker } from "@/ui/color-picker";
import { Slider } from "@/ui/slider";
import { useEditorDispatch, useEditorState } from "@/features/editor/state/editor-provider";
import { useExploration } from "../use-exploration";
import { BORDER_THICKNESS, clampThickness, DEFAULT_BORDER_COLOR, toBorderVersion } from "./border-versions";
import "./border-controls.css";

export function BorderControls() {
  const { border } = useEditorState();
  const dispatch = useEditorDispatch();
  const { current } = useExploration("stamp-border");
  const version = toBorderVersion(current);
  const range = BORDER_THICKNESS[version];
  const rowRef = useRef<HTMLDivElement>(null);

  function handleAdd() {
    dispatch({ type: "addBorder", border: { thickness: range.default, color: DEFAULT_BORDER_COLOR } });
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
        value={clampThickness(version, border.thickness)}
        minValue={range.min}
        maxValue={range.max}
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
