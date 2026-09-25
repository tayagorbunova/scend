"use client";

import type { SessionUser } from "@/lib/auth-client";
import { Button } from "@/ui/button";
import { Message } from "@/ui/message";
import { useSignOut } from "./hooks";
import styles from "./signed-in-account.module.css";

type SignedInAccountProps = {
  user: Pick<SessionUser, "name" | "email">;
};

export default function SignedInAccount({ user }: SignedInAccountProps) {
  const { signOutState, handleSignOut } = useSignOut();

  const isSigningOut = signOutState.status === "pending";

  return (
    <section className={styles.card}>
      <h2>Signed in</h2>
      <dl className={styles.details}>
        <dt>Name</dt>
        <dd>{user.name}</dd>
        <dt>Email</dt>
        <dd>{user.email}</dd>
      </dl>
      <Button variant="secondary" isDisabled={isSigningOut} onPress={handleSignOut}>
        {isSigningOut ? "Signing out…" : "Sign out"}
      </Button>
      {signOutState.status === "error" && <Message kind="alert">{signOutState.message}</Message>}
    </section>
  );
}
