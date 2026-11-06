import { Navigate, Outlet } from "react-router";
import { SessionWatcher, useSessionUser } from "@/features/auth";
import { ThemeExploration } from "@/lab/themes/theme-exploration";
import { LOGIN_ROUTE } from "@/lib/routes";

export function PrivateLayout() {
  const user = useSessionUser();

  if (!user) {
    return <Navigate to={LOGIN_ROUTE} replace />;
  }

  return (
    <SessionWatcher userId={user.id}>
      <ThemeExploration />
      <Outlet />
    </SessionWatcher>
  );
}
