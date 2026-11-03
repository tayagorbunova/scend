import type { PropsWithChildren } from "react";
import { AppNav } from "@/lab/app-nav/app-nav";
import { Logo } from "@/ui/logo";
import { VisuallyHidden } from "@/ui/visually-hidden";
import { PANEL_ATTRIBUTE } from "./collection-panel";
import { CollectionShell } from "./collection-shell";
import { StampGrid } from "./stamp-grid";
import { useSavedStamps } from "./use-saved-stamps";
import styles from "./collection-layout.module.css";
import "./collection-transitions.css";

export function CollectionLayout({ children }: PropsWithChildren) {
  const stamps = useSavedStamps();

  return (
    <CollectionShell>
      <header className={styles.rail}>
        <Logo />
        <AppNav current="collection" />
      </header>
      <div className={styles.aside} {...{ [PANEL_ATTRIBUTE]: true }}>
        {children}
      </div>
      <main className={styles.main}>
        <h1>
          <VisuallyHidden>Your collection</VisuallyHidden>
        </h1>
        <StampGrid stamps={stamps} />
      </main>
    </CollectionShell>
  );
}
