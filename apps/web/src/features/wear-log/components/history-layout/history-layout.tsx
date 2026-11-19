import type { PropsWithChildren, ReactNode } from "react";
import { ensureSessionUser } from "@/features/auth/server";
import { PANEL_ATTRIBUTE } from "@/lib/panel/panel-attribute";
import { VisuallyHidden } from "@/ui/visually-hidden";
import { PanelPage } from "@/components/panel-page/panel-page";
import styles from "../../styles/history-layout.module.css";
import "./wear-log-transitions.css";

type HistoryLayoutProps = PropsWithChildren<{
  panel: ReactNode;
}>;

export async function HistoryLayout({ panel, children }: HistoryLayoutProps) {
  await ensureSessionUser();

  return (
    <PanelPage className={styles.page}>
      <div className={styles.headerSpace} aria-hidden="true" />
      <main className={styles.main}>
        <h1 className={styles.title}>
          <VisuallyHidden>Scend of the day</VisuallyHidden>
        </h1>
        {children}
      </main>
      <div className={styles.aside} {...{ [PANEL_ATTRIBUTE]: true }}>
        {panel}
      </div>
    </PanelPage>
  );
}
