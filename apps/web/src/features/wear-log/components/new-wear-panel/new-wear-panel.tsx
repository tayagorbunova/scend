"use client";

import { getLocalTimeZone, today } from "@internationalized/date";
import type { Stamp, WriteWearRequest } from "@scend/contracts";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useId, useState } from "react";
import { useNavigate } from "@/lib/navigation/use-navigate";
import { savedStampsQuery } from "@/lib/stamps/stamp-queries";
import { DocumentTitle } from "@/components/document-title/document-title";
import { useRecentWears } from "../../hooks/use-recent-wears";
import { useWearWrite } from "../../hooks/use-wear-write";
import { WearForm } from "../wear-form/wear-form";
import { WearPanelHeader } from "../wear-panel-header/wear-panel-header";
import { WearPanelSkeleton } from "../wear-panel-skeleton/wear-panel-skeleton";

type NewWearPanelProps = {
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

export function NewWearPanel({ pickedStampIds = [], returnHref }: NewWearPanelProps) {
  const navigate = useNavigate();
  const stamps = useSuspenseQuery(savedStampsQuery()).data;
  const headingId = useId();
  const { isPending, recentStampIds, isFirstWear } = useRecentWears();
  const { write, mutate } = useWearWrite();
  const [initialDraft] = useState(() => createEmptyDraft(pickedStampIds));

  function save(request: WriteWearRequest) {
    mutate({ kind: "post", request }, { onSuccess: () => navigate(returnHref) });
  }

  if (isPending) {
    return (
      <section aria-labelledby={headingId}>
        <DocumentTitle>New wear</DocumentTitle>
        <WearPanelHeader
          headingId={headingId}
          title="New wear"
          onClose={() => navigate(returnHref)}
        />
        <WearPanelSkeleton />
      </section>
    );
  }

  return (
    <>
      <DocumentTitle>New wear</DocumentTitle>
      <WearForm
        mode={{ kind: "new" }}
        initialDraft={initialDraft}
        stamps={stamps}
        recentStampIds={recentStampIds}
        hasHints={isFirstWear}
        write={write}
        returnHref={returnHref}
        onSave={save}
        onLeave={(href) => navigate(href)}
      />
    </>
  );
}
