import { MAX_BORDER_THICKNESS, MIN_BORDER_THICKNESS } from "@scend/contracts";
import { ColorButton, ColorFields } from "@/ui/color-picker";
import { IconChoiceGroup, type IconChoiceOption } from "@/ui/icon-choice-group";
import { BorderIcon, CaptionBorderIcon, LineBorderIcon, NoBorderIcon } from "@/ui/icons";
import { PopoverDrillIn } from "@/ui/popover";
import { Slider } from "@/ui/slider";
import { getCaptionHeight, getCaptionHeightRange } from "../../../helpers/border-layout";
import { useEditorActions, useEditorStore } from "../../../state/editor-provider";
import type { StampBorder } from "../../../types/editor-state";

type BorderChoice = "none" | StampBorder["kind"];

const BORDER_CHOICES: IconChoiceOption<BorderChoice>[] = [
  { id: "none", label: "None", icon: <NoBorderIcon /> },
  { id: "frame", label: "Frame", icon: <BorderIcon /> },
  { id: "caption", label: "Caption", icon: <CaptionBorderIcon /> },
  { id: "line", label: "Line", icon: <LineBorderIcon /> },
];

export function BorderControls() {
  const border = useEditorStore((state) => state.border);
  const actions = useEditorActions();
  const thicknessLabel = border?.kind === "line" ? "Inset" : "Thickness";

  function handleChoice(choice: BorderChoice) {
    if (choice === "none") {
      actions.removeBorder();
    } else {
      actions.setBorderKind(choice);
    }
  }

  function handleCaptionHeight(height: number) {
    if (border) {
      actions.setCaptionRatio(height / border.thickness);
    }
  }

  return (
    <PopoverDrillIn
      title="Border"
      detailTitle="Color"
      detail={border && <ColorFields value={border.color} onChange={actions.setBorderColor} />}
    >
      {(colorPage) => (
        <>
          <IconChoiceGroup
            label="Border type"
            options={BORDER_CHOICES}
            selectedId={border?.kind ?? "none"}
            onSelect={handleChoice}
          />
          {border && (
            <>
              <Slider
                label={thicknessLabel}
                value={border.thickness}
                minValue={MIN_BORDER_THICKNESS}
                maxValue={MAX_BORDER_THICKNESS}
                step={1}
                onChange={actions.setBorderThickness}
              />
              {border.kind === "caption" && (
                <Slider
                  label="Caption height"
                  value={Math.round(getCaptionHeight(border))}
                  minValue={getCaptionHeightRange(border).min}
                  maxValue={getCaptionHeightRange(border).max}
                  step={1}
                  onChange={handleCaptionHeight}
                />
              )}
              <ColorButton
                ref={colorPage.ref}
                label="Color"
                value={border.color}
                onPress={colorPage.open}
              />
            </>
          )}
        </>
      )}
    </PopoverDrillIn>
  );
}
