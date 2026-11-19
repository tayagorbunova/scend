import "server-only";

import type { Stamp } from "@scend/contracts";
import type { ServerLoad } from "@/lib/query/prefetched-queries";
import { editedStampQuery, savedStampsQuery, stampQuery } from "@/lib/stamps/stamp-queries";
import { getSavedStamps } from "./get-saved-stamps";
import { getStamp } from "./get-stamp";

export function loadStamp(id: Stamp["id"]): ServerLoad {
  return (queryClient) => queryClient.query({ ...stampQuery(id), queryFn: () => getStamp(id) });
}

export function loadEditedStamp(id: Stamp["id"]): ServerLoad {
  return (queryClient) =>
    queryClient.query({
      ...editedStampQuery(id),
      queryFn: () => getStamp(id),
      // A gcTime of 0 would let TanStack drop the query before it's dehydrated.
      gcTime: Infinity,
    });
}

export function loadSavedStamps(): ServerLoad {
  return (queryClient) => queryClient.query({ ...savedStampsQuery(), queryFn: getSavedStamps });
}
