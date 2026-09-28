import "server-only";

import { cache } from "react";
import { redirect } from "next/navigation";
import { getSessionUserId } from "./get-session-user-id";

export const requireSession = cache(async () => {
  const userId = await getSessionUserId();

  if (!userId) {
    redirect("/login");
  }

  return { userId };
});
