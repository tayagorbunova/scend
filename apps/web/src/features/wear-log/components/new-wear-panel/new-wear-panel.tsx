"use client";

import { getLocalTimeZone, today } from "@internationalized/date";
import type { Stamp, WriteWearRequest } from "@scend/contracts";
import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import { useRecentWears } from "../../hooks/use-recent-wears";
import { useWearWrite } from "../../hooks/use-wear-write";
import { WearForm } from "../wear-form/wear-form";
import { WearPanelHeader } from "../wear-panel-header/wear-panel-header";
import { WearPanelSkeleton } from "../wear-panel-skeleton/wear-panel-skeleton";

type NewWearPanelProps = {
  stamps: Stamp[];
  pickedStampIds?: Stamp["id"][];
  returnHref: string;
};

function createEmptyDraft(stampIds: Stamp["id"][]): WriteWearRequest {
  return {
    wornOn: today(getLocalTimeZone()).toString(),
    stampIds,
    occasions: [],
    moods: [],
    weather: [],
    temperatures: [],
    timesOfDay: [],
    note: "",
  };
}

export function NewWearPanel({ stamps, pickedStampIds = [], returnHref }: NewWearPanelProps) {
  const router = useRouter();
  const headingId = useId();
  const { isPending, recentStampIds, isFirstWear } = useRecentWears();
  const { write, mutate } = useWearWrite();
  const [initialDraft] = useState(() => createEmptyDraft(pickedStampIds));

  function save(request: WriteWearRequest) {
    mutate({ kind: "post", request }, { onSuccess: () => router.push(returnHref) });
  }

  if (isPending) {
    return (
      <section aria-labelledby={headingId}>
        <WearPanelHeader
          headingId={headingId}
          title="New wear"
          onClose={() => router.push(returnHref)}
        />
        <WearPanelSkeleton />
      </section>
    );
  }

  return (
    <WearForm
      mode={{ kind: "new" }}
      initialDraft={initialDraft}
      stamps={stamps}
      recentStampIds={recentStampIds}
      hasHints={isFirstWear}
      write={write}
      returnHref={returnHref}
      onSave={save}
      onLeave={(href) => router.push(href)}
    />
  );
}
