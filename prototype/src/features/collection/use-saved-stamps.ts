import type { StampList } from "@scend/contracts";
import { useSuspenseQuery } from "@tanstack/react-query";
import { requestFromBrowser } from "@/lib/api/request-from-browser";

export function useSavedStamps() {
  const { data } = useSuspenseQuery({
    queryKey: ["stamps"],
    queryFn: ({ signal }) => requestFromBrowser<StampList>("/stamps", { signal }),
    staleTime: Infinity,
  });

  return data.items.filter((stamp) => stamp.status === "saved");
}
