import { AccountPage } from "@/features/account";
import { ensureSessionUser } from "@/features/auth/server";
import { PageTitle } from "@/components/page-title/page-title";

export default async function Account() {
  await ensureSessionUser();

  return (
    <>
      <PageTitle>Account</PageTitle>
      <AccountPage />
    </>
  );
}
