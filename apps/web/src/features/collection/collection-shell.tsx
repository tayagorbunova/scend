"use client";

import { useSelectedLayoutSegment } from "next/navigation";
import type { PropsWithChildren } from "react";
import styles from "./collection-layout.module.css";

const EDITOR_SEGMENT = "editor";

export function CollectionShell({ children }: PropsWithChildren) {
  const segment = useSelectedLayoutSegment();
  const mode = segment === EDITOR_SEGMENT ? "editor" : "collection";

  return (
    <div className={styles.page} data-mode={mode}>
      {children}
    </div>
  );
}
