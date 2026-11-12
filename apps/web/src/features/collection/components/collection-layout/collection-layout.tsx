import { ensureSessionUser } from "@/features/auth";
import { VisuallyHidden } from "@/ui/visually-hidden";
import type { PropsWithChildren, ReactNode } from "react";
import { CollectionShell } from "../collection-shell/collection-shell";
import { PANEL_ATTRIBUTE } from "@/lib/panel/panel-attribute";
import styles from "../../styles/collection-layout.module.css";
import "./collection-transitions.css";

type CollectionLayoutProps = PropsWithChildren<{
  grid: ReactNode;
}>;

export async function CollectionLayout({ grid, children }: CollectionLayoutProps) {
  await ensureSessionUser();

  return (
    <CollectionShell>
      <div className={styles.headerSpace} aria-hidden="true" />
      <div className={styles.aside} {...{ [PANEL_ATTRIBUTE]: true }}>
        {children}
      </div>
      <main className={styles.main}>
        <h1>
          <VisuallyHidden>Your collection</VisuallyHidden>
        </h1>
        <div className={styles.folder}>{grid}</div>
      </main>
    </CollectionShell>
  );
}
