import "server-only";

import { cache } from "react";
import { fetchApiFromServer } from "./fetch-api-from-server";

export type SessionUser = {
  id: string;
  name: string;
};

export const getSessionUser = cache(async (): Promise<SessionUser | null> => {
  const response = await fetchApiFromServer("/api/auth/get-session?disableRefresh=true");

  if (!response.ok) {
    throw new Error("Could not check your session.");
  }

  const session = (await response.json()) as { user?: { id?: unknown; name?: unknown } } | null;

  if (
    typeof session?.user?.id !== "string" ||
    !session.user.id ||
    typeof session.user.name !== "string"
  ) {
    return null;
  }

  return { id: session.user.id, name: session.user.name };
});
