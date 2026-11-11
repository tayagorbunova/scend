import type { CSSProperties } from "react";
import type { Stamp } from "@scend/contracts";
import { STAMP } from "@/features/wear-log/mock-wears";
import type { Values } from "@/lab/types";
import { QUESTIONS, type Draft } from "./draft";
import { PanelContent } from "./panel-content";
import { FILLED_DRAFT, SCENARIOS, type Scenario } from "./scenarios";

const LONG_NOTE = [
  "First wear after the summer, and it feels completely different in the cold. The citrus opening is gone in ten minutes and then it's just warm patchouli and something powdery that I can't name, maybe the musk.",
  "Bought from https://www.example-fragrance-shop.com/collections/maison-francis-kurkdjian/baccarat-rouge-540-extrait-de-parfum-70ml?variant=4412f94e9c5f",
  "Donaudampfschifffahrtsgesellschaftskapitänsmütze, no spaces at all, just to see what happens.",
].join("\n\n");

const LONG_NAMES = [
  "Eau de Parfum Extraordinaire Intense Pour Femme, Édition Limitée Printemps 2026",
  "Replica Lazy Sunday Morning By The Fireplace Under A Blanket",
  "Portrait of a Lady",
];

const OTHER_SCRIPTS = ["Ночь в Париже", "東京の雨", "عود الليل"];

const EVERY_ANSWER = Object.fromEntries(QUESTIONS.map((question) => [question.id, [...question.options]])) as Draft["answers"];

const BASE = SCENARIOS.default!;

// Copies of collection stamps under other names, for names the mock collection doesn't have.
function renamed(collection: Stamp[], names: string[], prefix: string) {
  return names.map((name, index): Stamp => {
    const source = collection[index % collection.length]!;

    return { ...source, id: `${prefix}-${index}`, fragrance: { ...source.fragrance, id: `${prefix}-fragrance-${index}`, name } };
  });
}

type StressCase = {
  label: string;
  scenario: Scenario;
  extraStamps?: Stamp[];
  width?: string;
};

function buildCases(collection: Stamp[]): StressCase[] {
  const long = renamed(collection, LONG_NAMES, "stress-long");
  const scripts = renamed(collection, OTHER_SCRIPTS, "stress-script");

  return [
    {
      label: "20 stamps layered, every answer and a long note",
      scenario: { ...BASE, draft: { ...FILLED_DRAFT, answers: EVERY_ANSWER, note: LONG_NOTE }, layerCount: 20 },
    },
    {
      label: "Very long fragrance names",
      scenario: { ...BASE, draft: { ...FILLED_DRAFT, stampIds: long.map((stamp) => stamp.id) } },
      extraStamps: long,
    },
    {
      label: "Other scripts and emoji",
      scenario: { ...BASE, draft: { ...FILLED_DRAFT, stampIds: scripts.map((stamp) => stamp.id), note: "🌸🍊✨ Дождь, 雨, مطر 💧" } },
      extraStamps: scripts,
    },
    {
      label: "Very short: one stamp, no answers",
      scenario: { ...BASE, draft: { ...BASE.draft, stampIds: [STAMP.n5], note: "ok" } },
    },
    {
      label: "A date years ago, and saving failed",
      scenario: { ...BASE, draft: { ...FILLED_DRAFT, date: "2003-02-28" }, save: "error" },
    },
    {
      label: "A long search with no results",
      scenario: { ...BASE, open: "picker", query: "Maison Francis Kurkdjian Baccarat Rouge 540 Extrait de Parfum 70 ml travel spray" },
    },
    {
      label: "320px wide, filled",
      scenario: { ...BASE, draft: FILLED_DRAFT },
      width: "320px",
    },
  ];
}

type StressColumnProps = {
  collection: Stamp[];
  byId: Map<string, Stamp>;
  recentIds: string[];
  values: Values;
};

// Worst cases stacked in one labelled column, each in its own panel frame.
export function StressColumn({ collection, byId, recentIds, values }: StressColumnProps) {
  return (
    <div className="wf-body wf-stress">
      {buildCases(collection).map((stressCase) => {
        const extra = stressCase.extraStamps ?? [];
        const caseById = new Map([...byId, ...extra.map((stamp) => [stamp.id, stamp] as const)]);

        return (
          <div key={stressCase.label} className="wf-stress__case">
            <p className="wf-stress__label">{stressCase.label}</p>
            <section
              className="wl-form-panel wf-panel wf-stress__frame"
              aria-label={stressCase.label}
              style={{ "--wf-stress-width": stressCase.width ?? "100%" } as CSSProperties}
            >
              <PanelContent
                scenario={stressCase.scenario}
                collection={[...extra, ...collection]}
                byId={caseById}
                recentIds={recentIds}
                values={values}
                onLeave={() => {}}
              />
            </section>
          </div>
        );
      })}
    </div>
  );
}
