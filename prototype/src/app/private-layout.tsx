import { Navigate, Outlet } from "react-router";
import { SessionWatcher, useSessionUser } from "@/features/auth";
import { AppRail } from "@/components/site-header/app-rail";
import { LeaveGuardProvider } from "@/lib/leave-guard/leave-guard";
import { LOGIN_ROUTE } from "@/lib/routes";

export function PrivateLayout() {
  const user = useSessionUser();

  if (!user) {
    return <Navigate to={LOGIN_ROUTE} replace />;
  }

  return (
    <SessionWatcher userId={user.id}>
      <LeaveGuardProvider>
        <AppRail />
        <Outlet />
      </LeaveGuardProvider>
    </SessionWatcher>
  );
}
