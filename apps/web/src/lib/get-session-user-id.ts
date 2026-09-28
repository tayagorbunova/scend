import "server-only";

import { cache } from "react";
import { fetchApiFromServer } from "./fetch-api-from-server";

export const getSessionUserId = cache(async () => {
  const response = await fetchApiFromServer("/api/auth/get-session?disableRefresh=true");

  if (!response.ok) {
    throw new Error("Could not check your session.");
  }

  const session = (await response.json()) as { user?: { id?: unknown } } | null;

  if (typeof session?.user?.id !== "string" || !session.user.id) {
    return null;
  }

  return session.user.id;
});
