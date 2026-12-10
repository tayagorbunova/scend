import type { Stamp } from "@scend/contracts";
import type { QueryClient } from "@tanstack/react-query";
import { ApiError } from "@/lib/api/api-error";
import { refreshSavedStamps, stampQuery } from "./stamp-queries";
import { deleteStamp } from "./stamps-api";

const NOT_FOUND = 404;

async function deleteIfPresent(id: Stamp["id"]) {
  try {
    await deleteStamp(id);
  } catch (error) {
    if (!(error instanceof ApiError && error.status === NOT_FOUND)) {
      throw error;
    }
  }
}

export async function removeStamp(queryClient: QueryClient, id: Stamp["id"]) {
  await deleteIfPresent(id);
  queryClient.removeQueries({ queryKey: stampQuery(id).queryKey, exact: true });
  await refreshSavedStamps(queryClient);
}
