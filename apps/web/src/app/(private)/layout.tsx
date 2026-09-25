import type { PropsWithChildren } from "react";
import { requireSession } from "@/lib/require-session";
import { PrivateAccess, SiteNavigation } from "./_components";

export default async function PrivateLayout({ children }: PropsWithChildren) {
  const { userId } = await requireSession();

  return (
    <PrivateAccess userId={userId}>
      <SiteNavigation />
      {children}
    </PrivateAccess>
  );
}
