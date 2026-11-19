import { ensureSessionUser } from "@/features/auth/server";
import { FocusAfterNavigationProvider } from "@/lib/focus-after-navigation";
import { VisuallyHidden } from "@/ui/visually-hidden";
import { PanelPage } from "@/components/panel-page/panel-page";
import type { PropsWithChildren, ReactNode } from "react";
import { PANEL_ATTRIBUTE } from "@/lib/panel/panel-attribute";
import styles from "../../styles/collection-layout.module.css";
import "./collection-transitions.css";

type CollectionLayoutProps = PropsWithChildren<{
  grid: ReactNode;
}>;

export async function CollectionLayout({ grid, children }: CollectionLayoutProps) {
  await ensureSessionUser();

  return (
    <FocusAfterNavigationProvider>
      <PanelPage className={styles.page}>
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
      </PanelPage>
    </FocusAfterNavigationProvider>
  );
}
