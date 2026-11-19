"use client";

import type { Folder, MoveStampRequest, Stamp } from "@scend/contracts";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useOptimistic, useTransition } from "react";
import { getApiErrorMessage } from "@/lib/api/get-api-error-message";
import { savedStampsQuery } from "@/lib/stamps/stamp-queries";
import { moveStamp } from "@/lib/stamps/stamps-api";
import { moveFolderStamp } from "../../helpers/folders-api";
import { SortableStampGrid } from "../sortable-stamp-grid/sortable-stamp-grid";

const MOVE_FAILED_MESSAGE =
  "Couldn’t save the new order, so the stamp went back. Please try again.";

type StampOrder = { kind: "collection" } | { kind: "folder"; id: Folder["id"] };

type StampMove = {
  stampId: Stamp["id"];
  request: MoveStampRequest;
};

type OrderedStampGridProps = {
  stamps: Stamp[];
  order: StampOrder;
};

export function OrderedStampGrid({ stamps, order }: OrderedStampGridProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [shownStamps, showStamps] = useOptimistic(stamps);
  const [isMoving, startMoving] = useTransition();

  function saveMove({ stampId, request }: StampMove) {
    if (order.kind === "folder") {
      return moveFolderStamp(order.id, stampId, request);
    }

    return moveStamp(stampId, request);
  }

  function refreshPickers() {
    if (order.kind === "collection") {
      void queryClient.invalidateQueries({ queryKey: savedStampsQuery().queryKey });
    }
  }

  const move = useMutation({ mutationFn: saveMove, onSettled: refreshPickers });
  let saveError: string | null = null;

  if (move.isError) {
    saveError = getApiErrorMessage(move.error, {}, MOVE_FAILED_MESSAGE);
  }

  function handleMove(stampId: Stamp["id"], ordered: Stamp[]) {
    const index = ordered.findIndex((stamp) => stamp.id === stampId);
    const request = { afterId: ordered[index - 1]?.id ?? null };

    startMoving(async () => {
      showStamps(ordered);
      await new Promise((resolve) => move.mutate({ stampId, request }, { onSettled: resolve }));
      router.refresh();
    });
  }

  return (
    <SortableStampGrid
      stamps={shownStamps}
      saveError={saveError}
      isSaving={isMoving}
      onMoveStart={() => move.reset()}
      onMove={handleMove}
    />
  );
}
