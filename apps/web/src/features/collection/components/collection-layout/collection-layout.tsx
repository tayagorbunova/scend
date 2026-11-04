import { ensureSessionUser } from "@/features/auth";
import { AvatarLink } from "@/ui/avatar-link";
import { ACCOUNT_ROUTE, COLLECTION_ROUTE } from "@/lib/routes";
import { LogoLink } from "@/ui/logo-link";
import { VisuallyHidden } from "@/ui/visually-hidden";
import type { PropsWithChildren } from "react";
import { CollectionShell } from "../collection-shell/collection-shell";
import { getSavedStamps } from "../../helpers/get-saved-stamps";
import { StampGrid } from "../stamp-grid/stamp-grid";
import { PANEL_ATTRIBUTE } from "@/lib/panel/panel-attribute";
import styles from "../../styles/collection-layout.module.css";
import "./collection-transitions.css";

export async function CollectionLayout({ children }: PropsWithChildren) {
  const [user, stamps] = await Promise.all([ensureSessionUser(), getSavedStamps()]);

  return (
    <CollectionShell>
      <header className={styles.rail}>
        <LogoLink href={COLLECTION_ROUTE} />
        <AvatarLink href={ACCOUNT_ROUTE} name={user.name} />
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
