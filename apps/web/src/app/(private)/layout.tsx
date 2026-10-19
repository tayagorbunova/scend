import { ensureSessionUser, SessionWatcher } from "@/features/auth";

export default async function PrivateLayout({ children }: LayoutProps<"/">) {
  const user = await ensureSessionUser();

  return <SessionWatcher userId={user.id}>{children}</SessionWatcher>;
}
