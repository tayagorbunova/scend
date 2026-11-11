import { useInfiniteQuery } from "@tanstack/react-query";
import { getRecentStampIds } from "../helpers/get-recent-stamp-ids";
import { wearsQuery } from "../helpers/wears-query";

export function useRecentWears() {
  const wears = useInfiniteQuery(wearsQuery());
  const pages = wears.data?.pages ?? [];

  return {
    isPending: wears.isPending,
    recentStampIds: getRecentStampIds(pages),
    isFirstWear: wears.isSuccess && pages.every((page) => page.items.length === 0),
  };
}
