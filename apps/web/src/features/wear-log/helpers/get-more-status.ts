import type { UseInfiniteQueryResult } from "@tanstack/react-query";
import type { LoadMoreStatus } from "../components/load-more/load-more";

export function getMoreStatus(query: UseInfiniteQueryResult): LoadMoreStatus {
  if (query.isFetchingNextPage) {
    return "loading";
  }

  if (query.isFetchNextPageError) {
    return "failed";
  }

  if (!query.hasNextPage) {
    return "done";
  }

  return "idle";
}
