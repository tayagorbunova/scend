import { useRef, type ReactNode } from "react";
import { ToggleButton, ToggleButtonGroup, type Key } from "react-aria-components";
import { ColorPicker } from "@/ui/color-picker";
import { BorderIcon, CaptionBorderIcon, LineBorderIcon, NoBorderIcon } from "@/ui/icons";
import { Slider } from "@/ui/slider";
import { useEditorDispatch, useEditorState } from "@/features/editor/state/editor-provider";
import type { StampBorder } from "@/features/editor/state/editor-state";
import { BORDER_THICKNESS, CAPTION_RATIO, DEFAULT_BORDER_COLOR } from "./border-layout";
import "./border-controls.css";

type BorderType = "none" | StampBorder["kind"];

const BORDER_TYPES: { id: BorderType; label: string; icon: ReactNode }[] = [
  { id: "none", label: "None", icon: <NoBorderIcon /> },
  { id: "frame", label: "Frame", icon: <BorderIcon /> },
  { id: "caption", label: "Caption", icon: <CaptionBorderIcon /> },
  { id: "line", label: "Line", icon: <LineBorderIcon /> },
];

export function BorderControls() {
  const { border } = useEditorState();
  const dispatch = useEditorDispatch();
  const rowRef = useRef<HTMLDivElement>(null);
  const selectedType: BorderType = border?.kind ?? "none";

  function handleTypeChange(keys: Set<Key>) {
    const [type] = keys as Set<BorderType>;

    if (type === undefined || type === "none") {
      dispatch({ type: "removeBorder" });
    } else if (border) {
      dispatch({ type: "setBorderKind", kind: type });

      if (border.color === DEFAULT_BORDER_COLOR[border.kind]) {
        dispatch({ type: "setBorderColor", color: DEFAULT_BORDER_COLOR[type] });
      }
    } else {
      dispatch({
        type: "addBorder",
        border: {
          kind: type,
          thickness: BORDER_THICKNESS.default,
          captionRatio: CAPTION_RATIO.default,
          color: DEFAULT_BORDER_COLOR[type],
        },
      });
    }
  }

  return (
    <div className="border-controls">
      <ToggleButtonGroup
        aria-label="Border type"
        className="border-controls__types"
        selectionMode="single"
        disallowEmptySelection
        selectedKeys={[selectedType]}
        onSelectionChange={handleTypeChange}
      >
        {BORDER_TYPES.map((type) => (
          <ToggleButton key={type.id} id={type.id} className="border-controls__type">
            <span className="border-controls__icon">{type.icon}</span>
            {type.label}
          </ToggleButton>
        ))}
      </ToggleButtonGroup>
      {border && (
        <>
          <Slider
            label={border.kind === "line" ? "Inset" : "Thickness"}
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
        </>
      )}
    </div>
  );
}
