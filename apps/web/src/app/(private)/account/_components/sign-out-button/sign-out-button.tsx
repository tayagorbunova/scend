"use client";

import { Button } from "@/ui/button";
import { Message } from "@/ui/message";
import { useSignOut } from "./hooks";

export default function SignOutButton() {
  const { signOutState, handleSignOut } = useSignOut();

  return (
    <>
      <Button isPending={signOutState.status === "pending"} onPress={handleSignOut}>
        Sign out
      </Button>
      {signOutState.status === "error" && <Message kind="alert">{signOutState.message}</Message>}
    </>
  );
}
