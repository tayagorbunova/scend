import "server-only";

import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export const requireSession = cache(async () => {
  const apiURL = process.env.NEXT_PUBLIC_API_URL;

  if (!apiURL) {
    throw new Error("NEXT_PUBLIC_API_URL is required. See apps/web/.env.example.");
  }

  const cookieStore = await cookies();
  const response = await fetch(`${apiURL}/api/auth/get-session?disableRefresh=true`, {
    headers: { cookie: cookieStore.toString() },
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error("Could not check your session.");
  }

  const session = (await response.json()) as { user?: { id?: unknown } } | null;

  if (typeof session?.user?.id !== "string" || !session.user.id) {
    redirect("/login");
  }

  return { userId: session.user.id };
});
