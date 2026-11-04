import type { CSSProperties } from "react";
import { CHOICE_TINTS } from "@/lab/wear-log-pickers/choice-tints";
import type { Wear } from "./mock-wears";
import { EMOJI, capitalise } from "./options";

export function EmojiTags({ wear }: { wear: Wear }) {
  const options = [wear.timeOfDay, wear.occasion, ...wear.moods, ...wear.weather, wear.temperature].filter(
    (value): value is NonNullable<typeof value> => value !== null,
  );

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
