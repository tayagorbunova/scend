import type { PropsWithChildren } from "react";
import { requireSession } from "@/lib/require-session";
import { PrivateAccess } from "./_components";

export default async function PrivateLayout({ children }: PropsWithChildren) {
  const { user } = await requireSession();

  return <PrivateAccess userId={user.id}>{children}</PrivateAccess>;
}
