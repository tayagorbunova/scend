import type { Stamp } from "@scend/contracts";
import { useSuspenseQuery } from "@tanstack/react-query";
import { requestFromBrowser } from "@/lib/api/request-from-browser";

export function useStamp(id: Stamp["id"]) {
  const { data } = useSuspenseQuery({
    queryKey: ["stamps", id],
    queryFn: ({ signal }) =>
      requestFromBrowser<Stamp>(`/stamps/${encodeURIComponent(id)}`, { signal }),
    staleTime: Infinity,
    retry: false,
  });

  return data;
}
