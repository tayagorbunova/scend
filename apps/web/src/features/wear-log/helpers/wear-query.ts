import type { Wear } from "@scend/contracts";
import { queryOptions } from "@tanstack/react-query";
import { isNotFoundError } from "@/lib/api/api-error";
import { getWear } from "./wears-api";

const MAX_RETRIES = 3;

export function wearQuery(id: Wear["id"]) {
  return queryOptions({
    queryKey: ["wear", id],
    queryFn: ({ signal }) => getWear(id, signal),
    staleTime: Infinity,
    retry: (failureCount, error) => !isNotFoundError(error) && failureCount < MAX_RETRIES,
  });
}
