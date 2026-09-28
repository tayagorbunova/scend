import "server-only";

import { cache } from "react";
import { redirect } from "next/navigation";
import { getSessionUser } from "./get-session-user";

export const requireSession = cache(async () => {
  const user = await getSessionUser();

  if (!user) {
    redirect("/login");
  }

  return { user };
});
