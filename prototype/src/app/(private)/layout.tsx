import type { PropsWithChildren } from "react";
import { SiteHeader } from "@/components/site-header/site-header";
import { useServerData } from "@/fake-server/use-server-data";
import { SessionWatcher } from "@/features/auth";
import { ensureSessionUser } from "@/features/auth/server";
import { LeaveGuardProvider } from "@/lib/leave-guard/leave-guard";
import "@/components/site-header/site-header-transitions.css";

export default function PrivateLayout({ children }: PropsWithChildren) {
  const user = useServerData(["session-user"], ensureSessionUser);

  return (
    <SessionWatcher userId={user.id}>
      <LeaveGuardProvider>
        <SiteHeader />
        {children}
      </LeaveGuardProvider>
    </SessionWatcher>
  );
}
