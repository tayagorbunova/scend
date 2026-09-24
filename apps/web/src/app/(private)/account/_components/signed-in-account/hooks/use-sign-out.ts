"use client";

import { useState } from "react";
import { authClient } from "@/lib/auth-client";

type SignOutState =
  { status: "idle" } | { status: "pending" } | { status: "error"; message: string };

export function useSignOut() {
  const [signOutState, setSignOutState] = useState<SignOutState>({ status: "idle" });

  async function handleSignOut() {
    setSignOutState({ status: "pending" });

    try {
      const result = await authClient.signOut();

      if (result.error) {
        setSignOutState({
          status: "error",
          message: "Could not sign out. Please try again.",
        });

        return;
      }

      setSignOutState({ status: "idle" });
    } catch {
      setSignOutState({
        status: "error",
        message: "Could not reach the server. Please try signing out again.",
      });
    }
  }

  return { signOutState, handleSignOut };
}
