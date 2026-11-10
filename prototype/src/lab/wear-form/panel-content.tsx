import type { Stamp } from "@scend/contracts";
import type { Values } from "@/lab/types";
import { useDraft, type Draft } from "./draft";
import { PanelLoading, PanelNotFound } from "./panel-states";
import type { Scenario } from "./scenarios";
import { TicketPanel } from "./ticket-version";

type PanelContentProps = {
  scenario: Scenario;
  collection: Stamp[];
  byId: Map<string, Stamp>;
  recentIds: string[];
  values: Values;
  onLeave: () => void;
};

// One panel's contents, fed by a scenario; the stress column renders several of these.
export function PanelContent({ scenario, collection, byId, recentIds, values, onLeave }: PanelContentProps) {
  const shown = scenario.collection === "empty" ? [] : collection;
  const initialDraft: Draft =
    scenario.layerCount === null
      ? scenario.draft
      : { ...scenario.draft, stampIds: shown.slice(0, scenario.layerCount).map((stamp) => stamp.id) };
  const state = useDraft(initialDraft);

  if (scenario.load === "loading") {
    return <PanelLoading onLeave={onLeave} />;
  }

  if (scenario.load === "not-found") {
    return <PanelNotFound onLeave={onLeave} />;
  }

  return (
    <TicketPanel
      scenario={scenario}
      initialDraft={initialDraft}
      state={state}
      collection={shown}
      byId={byId}
      recentIds={scenario.hasRecent ? recentIds : []}
      values={values}
      onLeave={onLeave}
    />
  );
}
