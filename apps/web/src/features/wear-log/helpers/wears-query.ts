import type { Stamp, WearPage } from "@scend/contracts";
import { infiniteQueryOptions } from "@tanstack/react-query";
import { listWears } from "./wears-api";

const FIRST_PAGE: WearPage["nextCursor"] = null;

// One fragrance's wears sit under the same key, so a write that refreshes every wear refreshes them too.
export function wearsQuery(stampId: Stamp["id"] | null = null) {
  return infiniteQueryOptions({
    queryKey: stampId === null ? ["wears"] : ["wears", { stampId }],
    queryFn: ({ pageParam, signal }) => listWears({ cursor: pageParam, stampId }, signal),
    initialPageParam: FIRST_PAGE,
    getNextPageParam: (lastPage) => lastPage.nextCursor,
  });
}
