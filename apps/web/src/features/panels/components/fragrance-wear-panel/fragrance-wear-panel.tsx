"use client";

import { useSuspenseQuery } from "@tanstack/react-query";
import { EditWearPanel, NewWearPanel } from "@/features/wear-log";
import type { Panel } from "@/lib/panel/panel";
import { usePanelHref } from "@/lib/panel/use-panel";
import { stampQuery } from "@/lib/stamps/stamp-queries";

type FragranceWearPanelProps = {
  panel: Extract<Panel, { kind: "fragrance-wear" }>;
};

export function FragranceWearPanel({ panel }: FragranceWearPanelProps) {
  const stamp = useSuspenseQuery(stampQuery(panel.id)).data;
  const returnHref = usePanelHref()({ kind: "fragrance", id: stamp.id, view: "log" });

  if (panel.wear.kind === "new") {
    return <NewWearPanel pickedStampIds={[stamp.id]} returnHref={returnHref} />;
  }

  return <EditWearPanel wearId={panel.wear.id} returnHref={returnHref} />;
}
