import type { Stamp } from "@scend/contracts";

export type Preview = "hover" | "focus" | null;

// What a state seeds; the envelope stays interactive from there.
export type Scenario = {
  drafts: Stamp[];
  isOpen: boolean;
  preview: Preview;
};

function repeat(drafts: Stamp[], count: number) {
  return Array.from({ length: count }, (_, index) => {
    const stamp = drafts[index % drafts.length]!;

    return { ...stamp, id: `${stamp.id}-${index}` };
  });
}

export function withMissingPictures(drafts: Stamp[]) {
  return drafts.map((stamp) => ({ ...stamp, thumbnailUrl: `/missing/${stamp.id}.webp` }));
}

export function manyDrafts(drafts: Stamp[], count: number) {
  return drafts.length === 0 ? [] : repeat(drafts, count);
}

export function getScenario(state: string, drafts: Stamp[]): Scenario {
  const closed = { drafts, isOpen: false, preview: null };

  switch (state) {
    case "hover":
      return { ...closed, preview: "hover" };
    case "focus":
      return { ...closed, preview: "focus" };
    case "open":
      return { ...closed, isOpen: true };
    case "one":
      return { ...closed, drafts: drafts.slice(0, 1) };
    case "two":
      return { ...closed, drafts: drafts.slice(0, 2) };
    case "many":
      return { ...closed, drafts: manyDrafts(drafts, 40), isOpen: true };
    case "none":
      return { ...closed, drafts: [] };
    case "broken":
      return { ...closed, drafts: withMissingPictures(drafts) };
    default:
      return closed;
  }
}
