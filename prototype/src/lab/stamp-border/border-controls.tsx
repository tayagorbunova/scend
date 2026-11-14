import { ChoiceGroup, type Choice } from "@/ui/choice-group";
import { ColorButton, ColorFields } from "@/ui/color-picker";
import { BorderIcon, CaptionBorderIcon, LineBorderIcon, NoBorderIcon } from "@/ui/icons";
import { PopoverDrillIn } from "@/ui/popover";
import { Slider } from "@/ui/slider";
import { useEditorDispatch, useEditorState } from "@/features/editor/state/editor-provider";
import type { StampBorder } from "@/features/editor/state/editor-state";
import { useExploration } from "../use-exploration";
import {
  BORDER_THICKNESS,
  CAPTION_RATIO,
  DEFAULT_BORDER_COLOR,
  getCaptionHeight,
  getCaptionHeightRange,
} from "./border-layout";
import { getBorderState } from "./border-states";

type BorderType = "none" | StampBorder["kind"];

const BORDER_TYPES: Choice<BorderType>[] = [
  { id: "none", label: "None", icon: <NoBorderIcon /> },
  { id: "frame", label: "Frame", icon: <BorderIcon /> },
  { id: "caption", label: "Caption", icon: <CaptionBorderIcon /> },
  { id: "line", label: "Line", icon: <LineBorderIcon /> },
];

export function BorderControls() {
  const { border } = useEditorState();
  const dispatch = useEditorDispatch();
  const borderStates = useExploration("stamp-border");

  function handleTypeChange(type: BorderType) {
    if (type === "none") {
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

  function handleColorChange(color: StampBorder["color"]) {
    dispatch({ type: "setBorderColor", color });
  }

  return (
    <PopoverDrillIn
      defaultPage={getBorderState(borderStates.current).page}
      title="Border"
      detailTitle="Color"
      detail={border && <ColorFields value={border.color} onChange={handleColorChange} />}
    >
      {(colorPage) => (
        <>
          <ChoiceGroup
            label="Border type"
            choices={BORDER_TYPES}
            value={border?.kind ?? "none"}
            onChange={handleTypeChange}
          />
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
              {border.kind === "caption" && (
                <Slider
                  label="Caption height"
                  value={Math.round(getCaptionHeight(border))}
                  minValue={getCaptionHeightRange(border).min}
                  maxValue={getCaptionHeightRange(border).max}
                  step={1}
                  onChange={(height) => dispatch({ type: "setCaptionRatio", captionRatio: height / border.thickness })}
                />
              )}
              <ColorButton ref={colorPage.ref} label="Color" value={border.color} onPress={colorPage.open} />
            </>
          )}
        </>
      )}
    </PopoverDrillIn>
  );
}
