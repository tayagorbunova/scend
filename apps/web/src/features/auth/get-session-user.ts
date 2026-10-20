import "server-only";

import type { Session } from "@scend/contracts";
import { cache } from "react";
import { requestFromServer } from "@/lib/api/request-from-server";

// Server components can't pass a refreshed session cookie on to the browser, so only the browser refreshes it.
const SESSION_PATH = "/api/auth/get-session?disableRefresh=true";

export const getSessionUser = cache(async () => {
  const session = await requestFromServer<Session | null>(SESSION_PATH);

  return session?.user ?? null;
});
