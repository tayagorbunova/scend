import type { CSSProperties } from "react";
import { CHOICE_TINTS } from "@/lab/wear-log-pickers/choice-tints";
import { EMOJI, capitalise } from "./options";
import type { Wear } from "./wear";

export function EmojiTags({ wear }: { wear: Wear }) {
  const options = [...wear.timesOfDay, ...wear.occasions, ...wear.moods, ...wear.weather, ...wear.temperatures];

  return (
    <ul className="wl-emoji-tags">
      {options.map((option) => (
        <li key={option} className="wl-emoji-tag" style={{ "--choice-tint": CHOICE_TINTS[option] } as CSSProperties}>
          <span aria-hidden="true">{EMOJI[option]}</span>
          {capitalise(option)}
        </li>
      ))}
    </ul>
  );
}
