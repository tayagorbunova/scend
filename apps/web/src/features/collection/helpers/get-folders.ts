import "server-only";

import type { Folder, FolderSummaryList } from "@scend/contracts";
import { notFound } from "next/navigation";
import { cache } from "react";
import { requestForSessionUser } from "@/features/auth/server";
import { ApiError } from "@/lib/api/api-error";

const NOT_A_FOLDER_STATUSES = new Set([400, 404]);

export const getFolders = cache(() => requestForSessionUser<FolderSummaryList>("/folders"));

export const getFolder = cache(async (id: Folder["id"]) => {
  try {
    return await requestForSessionUser<Folder>(`/folders/${encodeURIComponent(id)}`);
  } catch (error) {
    if (error instanceof ApiError && NOT_A_FOLDER_STATUSES.has(error.status)) {
      notFound();
    }

    throw error;
  }
});
