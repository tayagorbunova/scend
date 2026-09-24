"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { AuthForm } from "./_components";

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
    content = <p role="status">Opening your account…</p>;
  } else {
    content = <AuthForm />;
  }

  return (
    <main>
      <h1>Login</h1>
      {content}
    </main>
  );
}
