import "server-only";

import type { Session } from "@scend/contracts";
import { redirect } from "next/navigation";
import { cache } from "react";
import { ApiError } from "@/lib/api/api-error";
import type { ApiPath } from "@/lib/api/request";
import { requestFromServer } from "@/lib/api/request-from-server";
import { LOGIN_ROUTE } from "@/lib/routes";

// Server components can't pass a refreshed session cookie on to the browser, so only the browser refreshes it.
const SESSION_PATH = "/api/auth/get-session?disableRefresh=true";

const UNAUTHORIZED_STATUS = 401;

export const getSessionUser = cache(async () => {
  const session = await requestFromServer<Session | null>(SESSION_PATH);

  return session?.user ?? null;
});

export async function ensureSessionUser() {
  const user = await getSessionUser();

  if (!user) {
    redirect(LOGIN_ROUTE);
  }

  return user;
}

export async function requestForSessionUser<T>(path: ApiPath) {
  try {
    return await requestFromServer<T>(path);
  } catch (error) {
    if (error instanceof ApiError && error.status === UNAUTHORIZED_STATUS) {
      redirect(LOGIN_ROUTE);
    }

    throw error;
  }
}
