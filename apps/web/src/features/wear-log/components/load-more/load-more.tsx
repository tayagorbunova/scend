"use client";

import { useEffect, useEffectEvent, useRef } from "react";
import { Button } from "@/ui/button";
import { Message } from "@/ui/message";
import { VisuallyHidden } from "@/ui/visually-hidden";
import styles from "./load-more.module.css";

export type LoadMoreStatus = "idle" | "loading" | "failed" | "done";

type LoadMoreProps = {
  status: LoadMoreStatus;
  onLoadMore: () => void;
  onRetry: () => void;
};

export function LoadMore({ status, onLoadMore, onRetry }: LoadMoreProps) {
  const sentinelRef = useRef<HTMLDivElement>(null);
  const loadMore = useEffectEvent(onLoadMore);

  useEffect(() => {
    const sentinel = sentinelRef.current;

    if (!sentinel || status !== "idle") {
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        loadMore();
      }
    });

    observer.observe(sentinel);

    return () => observer.disconnect();
  }, [status]);

  return (
    <div ref={sentinelRef} className={styles.more}>
      <p role="status" className={styles.status}>
        {status === "loading" && "Loading earlier wears…"}
        {status === "done" && <VisuallyHidden>No earlier wears.</VisuallyHidden>}
      </p>
      {status === "failed" && (
        <div className={styles.failed}>
          <Message kind="alert">Couldn&apos;t load earlier wears.</Message>
          <Button variant="secondary" onPress={onRetry}>
            Try again
          </Button>
        </div>
      )}
    </div>
  );
}
