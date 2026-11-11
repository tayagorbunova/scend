"use client";

import type { Stamp, Wear, WriteWearRequest } from "@scend/contracts";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useId } from "react";
import { HISTORY_ROUTE } from "@/lib/routes";
import { Button } from "@/ui/button";
import { ButtonLink } from "@/ui/button-link";
import { isWearNotFound, wearQuery } from "../../helpers/wear-query";
import { useRecentWears } from "../../hooks/use-recent-wears";
import { useWearWrite } from "../../hooks/use-wear-write";
import { WearForm } from "../wear-form/wear-form";
import { WearPanelHeader } from "../wear-panel-header/wear-panel-header";
import { WearPanelMessage } from "../wear-panel-message/wear-panel-message";
import { WearPanelSkeleton } from "../wear-panel-skeleton/wear-panel-skeleton";

type EditWearPanelProps = {
  wearId: Wear["id"];
  stamps: Stamp[];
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

export function EditWearPanel({ wearId, stamps }: EditWearPanelProps) {
  const router = useRouter();
  const headingId = useId();
  const wear = useQuery(wearQuery(wearId));
  const { recentStampIds } = useRecentWears();
  const { write, mutate } = useWearWrite();
  let content = <WearPanelSkeleton />;

  function leave(href: string) {
    router.push(href);
  }

  if (wear.isSuccess) {
    return (
      <WearForm
        mode={{
          kind: "edit",
          onDelete: () =>
            mutate({ kind: "delete", id: wearId }, { onSuccess: () => leave(HISTORY_ROUTE) }),
        }}
        initialDraft={toDraft(wear.data, stamps)}
        stamps={stamps}
        recentStampIds={recentStampIds}
        hasHints={false}
        write={write}
        onSave={(request) =>
          mutate({ kind: "save", id: wearId, request }, { onSuccess: () => leave(HISTORY_ROUTE) })
        }
        onLeave={leave}
      />
    );
  }

  if (wear.isError && isWearNotFound(wear.error)) {
    content = (
      <WearPanelMessage
        title="This wear isn't in your History."
        text="It may have been deleted in another tab."
        action={<ButtonLink href={HISTORY_ROUTE}>Back to History</ButtonLink>}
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
      <WearPanelHeader
        headingId={headingId}
        title="Edit wear"
        onClose={() => leave(HISTORY_ROUTE)}
      />
      {content}
    </section>
  );
}
