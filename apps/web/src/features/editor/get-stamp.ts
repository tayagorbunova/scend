import "server-only";

import type { Stamp } from "@scend/contracts";
import { notFound } from "next/navigation";
import { requestForSessionUser } from "@/features/auth";
import { ApiError } from "@/lib/api/api-error";

const NOT_A_STAMP_STATUSES = new Set([400, 404]);

export async function getStamp(id: Stamp["id"]) {
  try {
    return await requestForSessionUser<Stamp>(`/stamps/${encodeURIComponent(id)}`);
  } catch (error) {
    if (error instanceof ApiError && NOT_A_STAMP_STATUSES.has(error.status)) {
      notFound();
    }

    throw error;
  }
}
