"use client";

import type { Stamp } from "@scend/contracts";
import { FragranceCardLayout, PanelContentTransition } from "@/features/collection";
import { ScendDiary } from "@/features/diary";
import { ExistingStampEditor, NewStamp } from "@/features/editor";
import { EditWearPanel, FragranceLog, NewWearPanel } from "@/features/wear-log";
import type { FragranceView, Panel } from "@/lib/panel/panel";
import { usePanelHref } from "@/lib/panel/use-panel";
import { FragranceWearPanel } from "../fragrance-wear-panel/fragrance-wear-panel";

type PanelContentProps = {
  panel: Panel;
};

function renderFragranceView(id: Stamp["id"], view: FragranceView) {
  if (view === "log") {
    return <FragranceLog fragranceId={id} />;
  }

  return <ScendDiary stampId={id} />;
}

export function PanelContent({ panel }: PanelContentProps) {
  const closeHref = usePanelHref()(null);

  switch (panel.kind) {
    case "fragrance":
      return (
        <FragranceCardLayout id={panel.id} view={panel.view}>
          {(view) => renderFragranceView(panel.id, view)}
        </FragranceCardLayout>
      );
    case "fragrance-wear":
      return (
        <PanelContentTransition>
          <FragranceWearPanel panel={panel} />
        </PanelContentTransition>
      );
    case "new-stamp":
      return (
        <PanelContentTransition>
          <NewStamp />
        </PanelContentTransition>
      );
    case "stamp":
      return (
        <PanelContentTransition>
          <ExistingStampEditor id={panel.id} />
        </PanelContentTransition>
      );
    case "wear":
      if (panel.wear.kind === "new") {
        return <NewWearPanel returnHref={closeHref} />;
      }

      return <EditWearPanel wearId={panel.wear.id} returnHref={closeHref} />;
  }
}
