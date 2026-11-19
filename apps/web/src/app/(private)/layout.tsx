import { SiteHeader } from "@/components/site-header/site-header";
import { SessionWatcher } from "@/features/auth";
import { ensureSessionUser } from "@/features/auth/server";
import { PanelPrefetch } from "@/features/panels/server";
import { LeaveGuardProvider } from "@/lib/leave-guard/leave-guard";
import "@/components/site-header/site-header-transitions.css";

export default async function PrivateLayout({ children }: LayoutProps<"/">) {
  const user = await ensureSessionUser();

  return (
    <SessionWatcher userId={user.id}>
      <LeaveGuardProvider>
        <SiteHeader />
        <PanelPrefetch>{children}</PanelPrefetch>
      </LeaveGuardProvider>
    </SessionWatcher>
  );
}
