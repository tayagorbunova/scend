import type { ReactNode } from "react";
import type { Wear } from "./mock-wears";
import { EMOJI } from "./options";
import { BoxMark, OvalMark, RingMark, ScallopMark } from "./postmarks";

export const TYPE_INK = {
  occasion: "#c2475a",
  mood: "#c39a2b",
  weather: "#2f7f86",
  time: "#3a4790",
};

export function seededRandom(seed: string) {
  let state = [...seed].reduce((hash, char) => (hash * 31 + char.charCodeAt(0)) >>> 0, 7);

  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;

    return state / 2 ** 32 - 0.5;
  };
}

function upper(words: string[]) {
  return words.join(" & ").toUpperCase();
}

export type MarkPlacement = {
  kind: keyof typeof TYPE_INK;
  option: string;
  mark: ReactNode;
};

export function marksFor(wear: Wear): MarkPlacement[] {
  const marks: MarkPlacement[] = [];
  const weatherOption = wear.weather[0] ?? wear.temperature;

  if (weatherOption) {
    marks.push({
      kind: "weather",
      option: weatherOption,
      mark: (
        <RingMark
          top={wear.weather.length > 0 ? upper(wear.weather) : "WEATHER"}
          bottom="· TODAY'S SKY ·"
          centre={(wear.temperature ?? weatherOption).toUpperCase()}
          emoji={EMOJI[weatherOption]!}
        />
      ),
    });
  }

  if (wear.occasion) {
    marks.push({
      kind: "occasion",
      option: wear.occasion,
      mark: <BoxMark label="OCCASION" centre={wear.occasion.toUpperCase()} emoji={EMOJI[wear.occasion]!} />,
    });
  }

  if (wear.moods.length > 0) {
    const [first, ...others] = wear.moods;

    marks.push({
      kind: "mood",
      option: first!,
      mark: (
        <OvalMark
          top="· FEELING ·"
          bottom={others.length > 0 ? `· & ${upper(others)} ·` : "· FEELING ·"}
          centre={first!.toUpperCase()}
          emoji={EMOJI[first!]!}
        />
      ),
    });
  }

  if (wear.timeOfDay) {
    marks.push({
      kind: "time",
      option: wear.timeOfDay,
      mark: <ScallopMark label="WORN IN THE" centre={wear.timeOfDay.toUpperCase()} emoji={EMOJI[wear.timeOfDay]!} />,
    });
  }

  return marks;
}

