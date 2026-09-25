"use client";

import { authClient } from "@/lib/auth-client";
import { Button } from "@/ui/button";
import { Message } from "@/ui/message";
import { SignedInAccount } from "./_components";
import styles from "./account.module.css";

export default function AccountPage() {
  const { data: session, isPending, error, refetch } = authClient.useSession();

  let content;

  if (isPending) {
    content = <Message kind="status">Checking your session…</Message>;
  } else if (error) {
    content = (
      <section>
        <Message kind="alert">Could not check your session. Please try again.</Message>
        <Button variant="secondary" onPress={() => refetch()}>
          Retry
        </Button>
      </section>
    );
  } else if (session) {
    content = <SignedInAccount key={session.user.id} user={session.user} />;
  } else {
    content = null;
  }

  return (
    <main className={styles.page}>
      <h1>Account</h1>
      {content}
    </main>
  );
}
