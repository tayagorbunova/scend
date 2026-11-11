import type { Wear } from "@scend/contracts";
import { queryOptions } from "@tanstack/react-query";
import { ApiError } from "@/lib/api/api-error";
import { getWear } from "./wears-api";

const MAX_RETRIES = 3;

const NOT_A_WEAR_STATUSES = new Set([400, 404]);

export function isWearNotFound(error: Error) {
  return error instanceof ApiError && NOT_A_WEAR_STATUSES.has(error.status);
}

export function wearQuery(id: Wear["id"]) {
  return queryOptions({
    queryKey: ["wear", id],
    queryFn: ({ signal }) => getWear(id, signal),
    staleTime: Infinity,
    retry: (failureCount, error) => !isWearNotFound(error) && failureCount < MAX_RETRIES,
  });
}
