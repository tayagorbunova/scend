import type { Metadata } from "next";
import { AccountPage } from "@/features/account";
import { ensureSessionUser } from "@/features/auth";

export const metadata: Metadata = {
  title: "Account",
};

export default async function Account() {
  await ensureSessionUser();

  return <AccountPage />;
}
