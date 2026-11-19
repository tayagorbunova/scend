import "server-only";

import type { Stamp } from "@scend/contracts";
import { notFound } from "next/navigation";
import { cache } from "react";
import { requestForSessionUser } from "@/features/auth/server";
import { isNotFoundError } from "@/lib/api/api-error";

export const getStamp = cache(async (id: Stamp["id"]) => {
  try {
    return await requestForSessionUser<Stamp>(`/stamps/${encodeURIComponent(id)}`);
  } catch (error) {
    if (isNotFoundError(error)) {
      notFound();
    }

    throw error;
  }
});
