"use client";

import type { SessionUser } from "@/lib/auth-client";
import { useSignOut } from "./hooks";

type SignedInAccountProps = {
  user: Pick<SessionUser, "name" | "email">;
};

export default function SignedInAccount({ user }: SignedInAccountProps) {
  const { signOutState, handleSignOut } = useSignOut();

  return (
    <section>
      <h2>Signed in</h2>
      <p>Name: {user.name}</p>
      <p>Email: {user.email}</p>
      <button type="button" onClick={handleSignOut} disabled={signOutState.status === "pending"}>
        {signOutState.status === "pending" ? "Signing out…" : "Sign out"}
      </button>
      {signOutState.status === "error" && <p role="alert">{signOutState.message}</p>}
    </section>
  );
}
