import type { PropsWithChildren } from "react";
import { ensureSessionUser } from "@/features/auth";
import { getSavedStamps } from "@/features/collection";
import { PANEL_ATTRIBUTE } from "@/lib/panel/panel-attribute";
import { ACCOUNT_ROUTE, COLLECTION_ROUTE } from "@/lib/routes";
import { AvatarLink } from "@/ui/avatar-link";
import { LogoLink } from "@/ui/logo-link";
import { VisuallyHidden } from "@/ui/visually-hidden";
import { HistoryShell } from "../history-shell/history-shell";
import { WearHistory } from "../wear-history/wear-history";
import { WearPrompt } from "../wear-prompt/wear-prompt";
import styles from "../../styles/history-layout.module.css";
import "./wear-log-transitions.css";

export async function HistoryLayout({ children }: PropsWithChildren) {
  const [user, stamps] = await Promise.all([ensureSessionUser(), getSavedStamps()]);

  return (
    <HistoryShell>
      <header className={styles.rail}>
        <LogoLink href={COLLECTION_ROUTE} />
        <AvatarLink href={ACCOUNT_ROUTE} name={user.name} />
      </header>
      <main className={styles.main}>
        <h1 className={styles.title}>
          <VisuallyHidden>History</VisuallyHidden>
        </h1>
        <WearPrompt />
        <WearHistory stamps={stamps} />
      </main>
      <div className={styles.aside} {...{ [PANEL_ATTRIBUTE]: true }}>
        {children}
      </div>
    </HistoryShell>
  );
}
