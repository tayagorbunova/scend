import type { Stamp } from "@scend/contracts";
import type { CSSProperties, ReactNode } from "react";
import type { Folder } from "./mock-folders";
import { getScenario, type Scenario } from "./scenarios";

type StressCase = {
  label: string;
  scenario: Scenario;
  frameWidth?: number;
};

const LONG_NAMES = [
  "Winter evenings by the fireplace with tea, a heavy blanket and a very good book",
  "🌸 Spring 🌿",
  "Ёлка и мандарины",
  "夏の夜",
  "A",
  "Samples I keep meaning to finish before they evaporate",
];

function withMissingPictures(stamps: Stamp[]) {
  return stamps.map((stamp) => ({ ...stamp, thumbnailUrl: `/missing/${stamp.id}.webp` }));
}

function manyStamps(saved: Stamp[], count: number) {
  return Array.from({ length: count }, (_, index) => {
    const stamp = saved[index % saved.length]!;

    return { ...stamp, id: `${stamp.id}-${index}` };
  });
}

function namedFolders(saved: Stamp[]): Folder[] {
  return LONG_NAMES.map((name, index) => ({
    id: `stress-${index}`,
    name,
    stamps: saved.slice(0, index % 4),
    colour: ["#ff3b30", "#70e000", "#2f6fde", "#7b2cbf", "#000000", "#ffd60a"][index]!,
  }));
}

function getCases(saved: Stamp[]): StressCase[] {
  const named = namedFolders(saved);
  const huge: Folder = { id: "stress-huge", name: "Everything", stamps: manyStamps(saved, 9999), colour: "#ff7b00" };
  const broken = getScenario("default", withMissingPictures(saved));

  return [
    { label: "Long names, emoji and other scripts", scenario: getScenario("default", saved, named) },
    { label: "A long name, open", scenario: { ...getScenario("default", saved, named), openId: named[0]!.id } },
    { label: "9999 stamps in a folder", scenario: getScenario("default", saved, [huge, ...named.slice(1, 3)]) },
    { label: "Missing pictures", scenario: { ...broken, openId: broken.folders[0]!.id } },
    { label: "320px frame, picking", scenario: getScenario("picking", saved), frameWidth: 320 },
    { label: "320px frame, long name and hint", scenario: getScenario("used-name", saved, named), frameWidth: 320 },
  ];
}

type StressColumnProps = {
  saved: Stamp[];
  renderShelf: (scenario: Scenario) => ReactNode;
};

export function StressColumn({ saved, renderShelf }: StressColumnProps) {
  return (
    <div className="cf-stress">
      {getCases(saved).map((stressCase) => (
        <section
          key={stressCase.label}
          className="cf-stress-case"
          style={{ "--cf-stress-width": stressCase.frameWidth ? `${stressCase.frameWidth}px` : undefined } as CSSProperties}
        >
          <h2 className="cf-stress-label">{stressCase.label}</h2>
          {renderShelf(stressCase.scenario)}
        </section>
      ))}
    </div>
  );
}
