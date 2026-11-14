import { useEffect, useRef, useState, type ReactNode } from "react";
import { Button, ToggleButton, ToggleButtonGroup, type Key } from "react-aria-components";
import { ColorButton, ColorFields } from "@/ui/color-picker";
import { ArrowLeftIcon, BorderIcon, CaptionBorderIcon, LineBorderIcon, NoBorderIcon } from "@/ui/icons";
import { PopoverTitle } from "@/ui/popover";
import { Slider } from "@/ui/slider";
import { useEditorDispatch, useEditorState } from "@/features/editor/state/editor-provider";
import type { StampBorder } from "@/features/editor/state/editor-state";
import { BORDER_THICKNESS, CAPTION_RATIO, DEFAULT_BORDER_COLOR } from "./border-layout";
import "./border-controls.css";

type BorderType = "none" | StampBorder["kind"];

type BorderView = { name: "main" | "color"; reachedBy: "opening" | "switching" };

const BORDER_TYPES: { id: BorderType; label: string; icon: ReactNode }[] = [
  { id: "none", label: "None", icon: <NoBorderIcon /> },
  { id: "frame", label: "Frame", icon: <BorderIcon /> },
  { id: "caption", label: "Caption", icon: <CaptionBorderIcon /> },
  { id: "line", label: "Line", icon: <LineBorderIcon /> },
];

export function BorderControls() {
  const { border } = useEditorState();
  const dispatch = useEditorDispatch();
  const [view, setView] = useState<BorderView>({ name: "main", reachedBy: "opening" });
  const colorButtonRef = useRef<HTMLButtonElement>(null);
  const parentCrumbRef = useRef<HTMLButtonElement>(null);
  const selectedType: BorderType = border?.kind ?? "none";

  useEffect(() => {
    if (view.reachedBy === "switching") {
      (view.name === "color" ? parentCrumbRef : colorButtonRef).current?.focus();
    }
  }, [view]);

  function showView(name: BorderView["name"]) {
    setView({ name, reachedBy: "switching" });
  }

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
    <>
      <PopoverTitle>
        {view.name === "main" ? (
          "Border"
        ) : (
          <>
            <Button ref={parentCrumbRef} className="border-controls__crumb" onPress={() => showView("main")}>
              <span className="border-controls__crumb-arrow">
                <ArrowLeftIcon />
              </span>
              Border
            </Button>
            <span className="border-controls__crumb-separator" aria-hidden="true">
              /
            </span>
            Color
          </>
        )}
      </PopoverTitle>
      <div className="border-controls" data-switched={view.reachedBy === "switching" ? "" : undefined}>
        <div className="border-controls__view border-controls__main" data-hidden={view.name === "main" ? undefined : ""}>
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
              <ColorButton
                ref={colorButtonRef}
                label="Color"
                value={border.color}
                onPress={() => showView("color")}
              />
            </>
          )}
        </div>
        {border && (
          <div className="border-controls__view border-controls__colour" data-hidden={view.name === "color" ? undefined : ""}>
            <ColorFields value={border.color} onChange={(color) => dispatch({ type: "setBorderColor", color })} />
          </div>
        )}
      </div>
    </>
  );
}
