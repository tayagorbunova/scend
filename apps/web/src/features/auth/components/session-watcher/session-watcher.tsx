"use client";

import type { Session } from "@scend/contracts";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { Fragment, useEffect, type PropsWithChildren } from "react";
import { Button } from "@/ui/button";
import { Message } from "@/ui/message";
import { authClient } from "../../helpers/auth-client";
import { LOGIN_ROUTE } from "@/lib/routes";
import styles from "./session-watcher.module.css";
import { useReturnFocus } from "./use-return-focus";

type SessionWatcherProps = PropsWithChildren<{
  userId: Session["user"]["id"];
}>;

export function SessionWatcher({ userId, children }: SessionWatcherProps) {
  const { data: session, isPending, error, refetch } = authClient.useSession();
  const router = useRouter();
  const queryClient = useQueryClient();

  const hasAnswer = !isPending && !error;
  const isSignedOut = hasAnswer && !session;
  const isOtherUser = hasAnswer && session !== null && session.user.id !== userId;

  useEffect(() => {
    if (isSignedOut) {
      router.replace(LOGIN_ROUTE);
    } else if (isOtherUser) {
      queryClient.clear();
      router.refresh();
    }
  }, [isSignedOut, isOtherUser, router, queryClient]);

  useReturnFocus(error !== null);

  if (isSignedOut || isOtherUser) {
    return <Message kind="status">Checking your session…</Message>;
  }

  let notice = null;

  if (error) {
    notice = (
      <div className={styles.notice}>
        <Message kind="alert">Could not check your session. Please try again.</Message>
        <Button variant="secondary" onPress={() => void refetch()}>
          Retry
        </Button>
      </div>
    );
  }

  return (
    <>
      {notice}
      <Fragment key={userId}>{children}</Fragment>
    </>
  );
}
