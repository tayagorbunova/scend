"use client";

import { Button } from "@/ui/button";
import { Message } from "@/ui/message";
import { useSignOut } from "./use-sign-out";

export function SignOutButton() {
  const { isPending, errorMessage, handleSignOut } = useSignOut();

  return (
    <>
      <Button isPending={isPending} onPress={handleSignOut}>
        Sign out
      </Button>
      {errorMessage && <Message kind="alert">{errorMessage}</Message>}
    </>
  );
}
