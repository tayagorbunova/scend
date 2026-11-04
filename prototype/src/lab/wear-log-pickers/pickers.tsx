import type { CSSProperties, PropsWithChildren } from "react";
import { EMOJI, capitalise } from "@/features/wear-log/options";
import { CHOICE_TINTS } from "./choice-tints";
import "./pickers.css";

const FRAME_STYLE = { "--choice-emoji": "1.25em" } as CSSProperties;

export function PickerFrame({ children }: PropsWithChildren) {
  return (
    <div className="choice-frame" data-motion="On" data-tint="Pastel" style={FRAME_STYLE}>
      {children}
    </div>
  );
}

type ChoiceButtonProps = {
  option: string;
  isSelected: boolean;
  onPress: () => void;
};

export function ChoiceButton({ option, isSelected, onPress }: ChoiceButtonProps) {
  return (
    <button
      type="button"
      className="choice"
      aria-pressed={isSelected}
      style={{ "--choice-tint": CHOICE_TINTS[option] } as CSSProperties}
      onClick={onPress}
    >
      <span className="choice__emoji" aria-hidden="true">
        {EMOJI[option]}
      </span>
      <span className="choice__label">{capitalise(option)}</span>
    </button>
  );
}
