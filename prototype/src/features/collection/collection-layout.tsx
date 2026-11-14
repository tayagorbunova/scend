import type { PropsWithChildren } from "react";
import { VisuallyHidden } from "@/ui/visually-hidden";
import { PANEL_ATTRIBUTE } from "./collection-panel";
import { CollectionShell } from "./collection-shell";
import { FolderShelf } from "./folders/folder-shelf";
import { useSavedStamps } from "./use-saved-stamps";
import styles from "./collection-layout.module.css";
import "./collection-transitions.css";

export function CollectionLayout({ children }: PropsWithChildren) {
  const stamps = useSavedStamps();

  return (
    <CollectionShell>
      <div className={styles.rail} aria-hidden="true" />
      <div className={styles.aside} {...{ [PANEL_ATTRIBUTE]: true }}>
        {children}
      </div>
      <main className={styles.main}>
        <h1>
          <VisuallyHidden>Your collection</VisuallyHidden>
        </h1>
        <FolderShelf saved={stamps} />
      </main>
    </CollectionShell>
  );
}
