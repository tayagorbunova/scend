"use client";

import { getLocalTimeZone, today } from "@internationalized/date";
import type { Stamp, WriteWearRequest } from "@scend/contracts";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { HISTORY_ROUTE } from "@/lib/routes";
import { useRecentWears } from "../../hooks/use-recent-wears";
import { useWearWrite } from "../../hooks/use-wear-write";
import { WearForm } from "../wear-form/wear-form";

type NewWearPanelProps = {
  stamps: Stamp[];
};

function createEmptyDraft(): WriteWearRequest {
  return {
    wornOn: today(getLocalTimeZone()).toString(),
    stampIds: [],
    occasions: [],
    moods: [],
    weather: [],
    temperatures: [],
    timesOfDay: [],
    note: "",
  };
}

export function NewWearPanel({ stamps }: NewWearPanelProps) {
  const router = useRouter();
  const { recentStampIds, isFirstWear } = useRecentWears();
  const { write, mutate } = useWearWrite();
  const [initialDraft] = useState(createEmptyDraft);

  function save(request: WriteWearRequest) {
    mutate({ kind: "post", request }, { onSuccess: () => router.push(HISTORY_ROUTE) });
  }

  return (
    <WearForm
      mode={{ kind: "new" }}
      initialDraft={initialDraft}
      stamps={stamps}
      recentStampIds={recentStampIds}
      hasHints={isFirstWear}
      write={write}
      onSave={save}
      onLeave={(href) => router.push(href)}
    />
  );
}
