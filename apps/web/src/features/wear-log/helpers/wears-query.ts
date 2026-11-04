import type { WearPage } from "@scend/contracts";
import { infiniteQueryOptions } from "@tanstack/react-query";
import { listWears } from "./wears-api";

const FIRST_PAGE: WearPage["nextCursor"] = null;

export function wearsQuery() {
  return infiniteQueryOptions({
    queryKey: ["wears"],
    queryFn: ({ pageParam, signal }) => listWears(pageParam, signal),
    initialPageParam: FIRST_PAGE,
    getNextPageParam: (lastPage) => lastPage.nextCursor,
  });
}
