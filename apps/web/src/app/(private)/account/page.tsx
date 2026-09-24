"use client";

import { authClient } from "@/lib/auth-client";
import { SignedInAccount } from "./_components";

export default function AccountPage() {
  const { data: session, isPending, error, refetch } = authClient.useSession();

  let content;

  if (isPending) {
    content = <p role="status">Checking your session…</p>;
  } else if (error) {
    content = (
      <section>
        <p role="alert">Could not check your session. Please try again.</p>
        <button type="button" onClick={() => refetch()}>
          Retry
        </button>
      </section>
    );
  } else if (session) {
    content = <SignedInAccount key={session.user.id} user={session.user} />;
  } else {
    content = null;
  }

  return (
    <main>
      <h1>Account</h1>
      {content}
    </main>
  );
}
