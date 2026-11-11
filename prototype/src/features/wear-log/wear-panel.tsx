import { useMemo } from "react";
import { useExploration } from "@/lab/use-exploration";
import { draftFromWear, useRecentStampIds } from "@/lab/wear-form/draft";
import { buildMockCollection } from "@/lab/wear-form/mock-collection";
import { PanelContent } from "@/lab/wear-form/panel-content";
import { SCENARIOS, type Scenario } from "@/lab/wear-form/scenarios";
import { StressColumn } from "@/lab/wear-form/stress";
import "@/lab/wear-log-pickers/pickers.css";
import "@/lab/wear-form/wear-form.css";
import { useStampsById, type WearLog } from "./shared";

type WearPanelProps = {
  log: WearLog;
};

export function WearPanel({ log }: WearPanelProps) {
  const { stamps } = useStampsById();
  const { current, values, key } = useExploration("wear-form");
  const collection = useMemo(() => buildMockCollection(stamps), [stamps]);
  const byId = useMemo(() => new Map(collection.map((stamp) => [stamp.id, stamp])), [collection]);
  const recentIds = useRecentStampIds(log.wears, collection);
  const editedId = log.drafting.kind === "edit" ? log.drafting.id : null;
  const wear = log.wears.find((candidate) => candidate.id === editedId);
  const base = SCENARIOS[current] ?? SCENARIOS.default!;
  // A wear opened from History edits that wear; the states otherwise seed the panel.
  const scenario: Scenario = wear ? { ...base, isEditing: true, draft: draftFromWear(wear) } : base;

  if (current === "stress") {
    return (
      <section className="wl-form-panel wf-panel" aria-label="Stress">
        <StressColumn collection={collection} byId={byId} recentIds={recentIds} values={values} />
      </section>
    );
  }

  return (
    <section className="wl-form-panel wf-panel" aria-label={scenario.isEditing ? "Edit wear" : "New wear"}>
      <PanelContent
        key={`${key}:${editedId ?? "new"}`}
        scenario={scenario}
        collection={collection}
        byId={byId}
        recentIds={recentIds}
        values={values}
        onLeave={log.close}
      />
    </section>
  );
}
