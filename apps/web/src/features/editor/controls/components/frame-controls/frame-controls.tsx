import { MAX_FRAME_THICKNESS, MIN_FRAME_THICKNESS } from "@scend/contracts";
import { ColorButton, ColorFields } from "@/ui/color-picker";
import { IconChoiceGroup, type IconChoiceOption } from "@/ui/icon-choice-group";
import { EvenFrameIcon, CaptionFrameIcon, LineFrameIcon, NoFrameIcon } from "@/ui/icons";
import { PopoverDrillIn } from "@/ui/popover";
import { Slider } from "@/ui/slider";
import { getStampEdge } from "../../../helpers/edge-choice";
import { getCaptionHeight, getCaptionHeightRange } from "../../../helpers/frame-layout";
import { useEditorActions, useEditorStore } from "../../../state/editor-provider";
import type { StampFrame } from "../../../types/editor-state";

type FrameChoice = "none" | StampFrame["kind"];

const FRAME_CHOICES: IconChoiceOption<FrameChoice>[] = [
  { id: "none", label: "None", icon: <NoFrameIcon /> },
  { id: "even", label: "Even", icon: <EvenFrameIcon /> },
  { id: "caption", label: "Caption", icon: <CaptionFrameIcon /> },
  { id: "line", label: "Line", icon: <LineFrameIcon /> },
];

export function FrameControls() {
  const frame = useEditorStore((state) => state.frame);
  const edge = getStampEdge(useEditorStore((state) => state.edge));
  const actions = useEditorActions();
  const thicknessLabel = frame?.kind === "line" ? "Inset" : "Thickness";

  function handleChoice(choice: FrameChoice) {
    if (choice === "none") {
      actions.removeFrame();
    } else {
      actions.setFrameKind(choice);
    }
  }

  function handleCaptionHeight(height: number) {
    if (frame) {
      actions.setCaptionRatio(height / frame.thickness);
    }
  }

  return (
    <PopoverDrillIn
      title="Frame"
      detailTitle="Color"
      detail={frame && <ColorFields value={frame.color} onChange={actions.setFrameColor} />}
    >
      {(colorPage) => (
        <>
          <IconChoiceGroup
            label="Frame type"
            options={FRAME_CHOICES}
            selectedId={frame?.kind ?? "none"}
            onSelect={handleChoice}
          />
          {frame && (
            <>
              <Slider
                label={thicknessLabel}
                value={frame.thickness}
                minValue={MIN_FRAME_THICKNESS}
                maxValue={MAX_FRAME_THICKNESS}
                step={1}
                onChange={actions.setFrameThickness}
              />
              {frame.kind === "caption" && (
                <Slider
                  label="Caption height"
                  value={Math.round(getCaptionHeight(frame, edge))}
                  minValue={getCaptionHeightRange(frame, edge).min}
                  maxValue={getCaptionHeightRange(frame, edge).max}
                  step={1}
                  onChange={handleCaptionHeight}
                />
              )}
              <ColorButton
                ref={colorPage.ref}
                label="Color"
                value={frame.color}
                onPress={colorPage.open}
              />
            </>
          )}
        </>
      )}
    </PopoverDrillIn>
  );
}
