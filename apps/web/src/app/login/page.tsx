"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/ui/button";
import { Message } from "@/ui/message";
import { AuthForm } from "./_components";
import styles from "./login.module.css";

export default function LoginPage() {
  const { data: session, isPending, error, refetch } = authClient.useSession();

  const router = useRouter();

  useEffect(() => {
    if (!isPending && !error && session) {
      router.replace("/account");
    }
  }, [isPending, error, session, router]);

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
    content = <Message kind="status">Opening your account…</Message>;
  } else {
    content = <AuthForm />;
  }

  return (
    <main className={styles.page}>
      <h1>Login</h1>
      {content}
    </main>
  );
}
