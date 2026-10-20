import "server-only";

import { redirect } from "next/navigation";
import { getSessionUser } from "./get-session-user";
import { LOGIN_ROUTE } from "@/lib/routes";

export async function ensureSessionUser() {
  const user = await getSessionUser();

  if (!user) {
    redirect(LOGIN_ROUTE);
  }

  return user;
}
