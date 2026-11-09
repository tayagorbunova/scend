import { SiteHeader } from "@/components/site-header/site-header";
import { ensureSessionUser, SessionWatcher } from "@/features/auth";
import { LeaveGuardProvider } from "@/lib/leave-guard/leave-guard";
import "@/components/site-header/site-header-transitions.css";

export default async function PrivateLayout({ children }: LayoutProps<"/">) {
  const user = await ensureSessionUser();

  return (
    <SessionWatcher userId={user.id}>
      <LeaveGuardProvider>
        <SiteHeader />
        {children}
      </LeaveGuardProvider>
    </SessionWatcher>
  );
}
