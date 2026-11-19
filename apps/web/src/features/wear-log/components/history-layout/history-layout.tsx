import type { PropsWithChildren } from "react";
import { ensureSessionUser } from "@/features/auth/server";
import { getSavedStamps } from "@/features/collection/server";
import { PANEL_ATTRIBUTE } from "@/lib/panel/panel-attribute";
import { VisuallyHidden } from "@/ui/visually-hidden";
import { PanelPage } from "@/components/panel-page/panel-page";
import { WearHistory } from "../wear-history/wear-history";
import { WearPrompt } from "../wear-prompt/wear-prompt";
import styles from "../../styles/history-layout.module.css";
import "./wear-log-transitions.css";

export async function HistoryLayout({ children }: PropsWithChildren) {
  const [, stamps] = await Promise.all([ensureSessionUser(), getSavedStamps()]);

  return (
    <PanelPage className={styles.page}>
      <div className={styles.headerSpace} aria-hidden="true" />
      <main className={styles.main}>
        <h1 className={styles.title}>
          <VisuallyHidden>Scend of the day</VisuallyHidden>
        </h1>
        <WearPrompt />
        <WearHistory stamps={stamps} />
      </main>
      <div className={styles.aside} {...{ [PANEL_ATTRIBUTE]: true }}>
        {children}
      </div>
    </PanelPage>
  );
}
