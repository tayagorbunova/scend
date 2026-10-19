import { AccountPage } from "@/features/account";
import { ensureSessionUser } from "@/features/auth";

export default async function Account() {
  await ensureSessionUser();

  return <AccountPage />;
}
