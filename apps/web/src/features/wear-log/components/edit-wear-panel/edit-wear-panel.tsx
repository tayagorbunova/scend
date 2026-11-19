"use client";

import type { Stamp, Wear, WriteWearRequest } from "@scend/contracts";
import { useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { useId } from "react";
import { useNavigate } from "@/lib/navigation/use-navigate";
import { savedStampsQuery } from "@/lib/stamps/stamp-queries";
import { DocumentTitle } from "@/components/document-title/document-title";
import { Button } from "@/ui/button";
import { ButtonLink } from "@/ui/button-link";
import { isNotFoundError } from "@/lib/api/api-error";
import { wearQuery } from "../../helpers/wear-query";
import { useRecentWears } from "../../hooks/use-recent-wears";
import { useWearWrite } from "../../hooks/use-wear-write";
import { WearForm } from "../wear-form/wear-form";
import { WearPanelHeader } from "../wear-panel-header/wear-panel-header";
import { WearPanelMessage } from "../wear-panel-message/wear-panel-message";
import { WearPanelSkeleton } from "../wear-panel-skeleton/wear-panel-skeleton";

type EditWearPanelProps = {
  wearId: Wear["id"];
  returnHref: string;
};

function toDraft(wear: Wear, stamps: Stamp[]): WriteWearRequest {
  const savedIds = new Set(stamps.map((stamp) => stamp.id));

  return {
    wornOn: wear.wornOn,
    stampIds: wear.stampIds.filter((id) => savedIds.has(id)),
    occasions: wear.occasions,
    moods: wear.moods,
    weather: wear.weather,
    temperatures: wear.temperatures,
    timesOfDay: wear.timesOfDay,
    note: wear.note,
  };
}

export function EditWearPanel({ wearId, returnHref }: EditWearPanelProps) {
  const navigate = useNavigate();
  const stamps = useSuspenseQuery(savedStampsQuery()).data;
  const headingId = useId();
  const wear = useQuery(wearQuery(wearId));
  const { recentStampIds } = useRecentWears();
  const { write, mutate } = useWearWrite();
  let content = <WearPanelSkeleton />;

  function leave(href: string) {
    navigate(href);
  }

  if (wear.isSuccess) {
    return (
      <>
        <DocumentTitle>Edit wear</DocumentTitle>
        <WearForm
          mode={{
            kind: "edit",
            onDelete: () =>
              mutate({ kind: "delete", id: wearId }, { onSuccess: () => leave(returnHref) }),
          }}
          initialDraft={toDraft(wear.data, stamps)}
          stamps={stamps}
          recentStampIds={recentStampIds}
          hasHints={false}
          write={write}
          returnHref={returnHref}
          onSave={(request) =>
            mutate({ kind: "save", id: wearId, request }, { onSuccess: () => leave(returnHref) })
          }
          onLeave={leave}
        />
      </>
    );
  }

  if (wear.isError && isNotFoundError(wear.error)) {
    content = (
      <WearPanelMessage
        title="This wear can't be found."
        text="It may have been deleted in another tab."
        action={<ButtonLink href={returnHref}>Close</ButtonLink>}
      />
    );
  } else if (wear.isError) {
    content = (
      <WearPanelMessage
        title="Couldn't load this wear."
        text="Check your connection and try again."
        action={<Button onPress={() => void wear.refetch()}>Try again</Button>}
      />
    );
  }

  return (
    <section aria-labelledby={headingId}>
      <DocumentTitle>Edit wear</DocumentTitle>
      <WearPanelHeader headingId={headingId} title="Edit wear" onClose={() => leave(returnHref)} />
      {content}
    </section>
  );
}
