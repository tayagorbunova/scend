import { AccountPage } from "@/features/account";
import { ensureSessionUser } from "@/features/auth/server";
import { DocumentTitle } from "@/components/document-title/document-title";

export default async function Account() {
  await ensureSessionUser();

  return (
    <>
      <DocumentTitle>Account</DocumentTitle>
      <AccountPage />
    </>
  );
}
