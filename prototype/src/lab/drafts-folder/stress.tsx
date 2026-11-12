import type { Stamp } from "@scend/contracts";
import type { CSSProperties } from "react";
import type { Values } from "../types";
import { manyDrafts, withMissingPictures } from "./scenarios";
import { Sealed } from "./versions";

type StressCase = {
  label: string;
  drafts: Stamp[];
  isOpen?: boolean;
  frameWidth?: number;
};

function getCases(drafts: Stamp[]): StressCase[] {
  return [
    { label: "9999 drafts", drafts: manyDrafts(drafts, 9999) },
    { label: "Missing pictures", drafts: withMissingPictures(drafts) },
    { label: "One draft", drafts: drafts.slice(0, 1) },
    { label: "320px frame, open", drafts, isOpen: true, frameWidth: 320 },
  ];
}

export function StressColumn({ drafts, values }: { drafts: Stamp[]; values: Values }) {
  return (
    <div className="ge-stress">
      {getCases(drafts).map((stressCase) => (
        <section
          key={stressCase.label}
          className="ge-stress-case"
          style={{ "--ge-stress-width": stressCase.frameWidth ? `${stressCase.frameWidth}px` : undefined } as CSSProperties}
        >
          <h2 className="ge-stress-label">{stressCase.label}</h2>
          <Sealed
            drafts={stressCase.drafts}
            values={values}
            isOpen={stressCase.isOpen ?? false}
            onToggle={() => undefined}
            savedGrid={null}
          />
        </section>
      ))}
    </div>
  );
}
