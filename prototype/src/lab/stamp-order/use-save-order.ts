import type { Folder, FolderSummaryList, Stamp, StampList } from "@scend/contracts";
import { useQueryClient } from "@tanstack/react-query";
import { requestFromBrowser } from "@/lib/api/request-from-browser";

const ENVELOPE_STAMPS_COUNT = 6;

// The grid shows the new order at once; the envelope's preview follows, and a failed save puts both back.
export function useSaveOrder(folderId: Folder["id"] | null) {
  const queryClient = useQueryClient();

  function showOrder(ordered: Stamp[]) {
    if (folderId === null) {
      queryClient.setQueryData<StampList>(["stamps"], (list) =>
        list && { items: [...ordered, ...list.items.filter((stamp) => stamp.status !== "saved")] },
      );
      return;
    }

    queryClient.setQueryData<Folder>(["folders", folderId], (folder) => folder && { ...folder, stamps: ordered });
    queryClient.setQueryData<FolderSummaryList>(["folders"], (list) =>
      list && {
        items: list.items.map((summary) =>
          summary.id === folderId ? { ...summary, latestStamps: ordered.slice(0, ENVELOPE_STAMPS_COUNT) } : summary,
        ),
      },
    );
  }

  return async function saveOrder(ordered: Stamp[], previous: Stamp[]) {
    showOrder(ordered);

    const path = folderId === null ? "/stamps/order" : `/folders/${encodeURIComponent(folderId)}/order`;

    try {
      await requestFromBrowser(path as `/${string}`, { method: "PUT", json: { stampIds: ordered.map((stamp) => stamp.id) } });
    } catch {
      showOrder(previous);
    }
  };
}

export function moveStamp(stamps: Stamp[], id: Stamp["id"], toIndex: number) {
  const moving = stamps.find((stamp) => stamp.id === id);

  if (!moving) {
    return stamps;
  }

  const rest = stamps.filter((stamp) => stamp.id !== id);

  return [...rest.slice(0, toIndex), moving, ...rest.slice(toIndex)];
}
