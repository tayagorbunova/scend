"use client";

import { Fragment, useEffect, type PropsWithChildren } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

type PrivateAccessProps = PropsWithChildren<{
  userId: string;
}>;

export default function PrivateAccess({ children, userId }: PrivateAccessProps) {
  const { data: session, isPending, error, refetch } = authClient.useSession();
  const router = useRouter();

  useEffect(() => {
    if (isPending || error) {
      return;
    }

    if (!session) {
      router.replace("/login");
      return;
    }

    if (session.user.id !== userId) {
      router.refresh();
    }
  }, [isPending, error, session, userId, router]);

  if (error) {
    return (
      <section>
        <p role="alert">Could not check your session. Please try again.</p>
        <button type="button" onClick={() => refetch()}>
          Retry
        </button>
      </section>
    );
  }

  const isSignedOut = !isPending && !session;
  const isDifferentUser = !isPending && session !== null && session.user.id !== userId;

  if (isSignedOut || isDifferentUser) {
    return <p role="status">Checking your session…</p>;
  }

  return <Fragment key={userId}>{children}</Fragment>;
}
