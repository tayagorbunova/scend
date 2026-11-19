import "server-only";

import type { StampList } from "@scend/contracts";
import { cache } from "react";
import { requestForSessionUser } from "@/features/auth/server";

const ENVELOPE_DRAFT_COUNT = 6;

export const getDrafts = cache(() => requestForSessionUser<StampList>("/stamps?status=draft"));

export const getEnvelopeDrafts = cache(() =>
  requestForSessionUser<StampList>(`/stamps?status=draft&limit=${ENVELOPE_DRAFT_COUNT}`),
);
