import type { PropsWithChildren, ReactNode } from "react";
import { useServerData } from "@/fake-server/use-server-data";
import { FocusAfterNavigationProvider } from "@/lib/focus-after-navigation";
import { PANEL_ATTRIBUTE } from "@/lib/panel/panel-attribute";
import { VisuallyHidden } from "@/ui/visually-hidden";
import { PanelPage } from "@/components/panel-page/panel-page";
import { getEnvelopeDrafts } from "../../helpers/get-drafts";
import { getFolders } from "../../helpers/get-folders";
import { FolderTransition } from "../folder-transition/folder-transition";
import { Shelf } from "../shelf/shelf";
import styles from "../../styles/collection-layout.module.css";
import "./collection-transitions.css";

type CollectionLayoutProps = PropsWithChildren<{
  panel: ReactNode;
}>;

export function CollectionLayout({ panel, children }: CollectionLayoutProps) {
  const drafts = useServerData(["envelope-drafts"], getEnvelopeDrafts);
  const folders = useServerData(["folders"], getFolders);

  return (
    <FocusAfterNavigationProvider>
      <PanelPage className={styles.page}>
        <div className={styles.headerSpace} aria-hidden="true" />
        <div className={styles.aside} {...{ [PANEL_ATTRIBUTE]: true }}>
          {panel}
        </div>
        <main className={styles.main}>
          <h1>
            <VisuallyHidden>Your collection</VisuallyHidden>
          </h1>
          <div className={styles.folder}>
            <Shelf drafts={drafts} folders={folders.items} />
            <FolderTransition>{children}</FolderTransition>
          </div>
        </main>
      </PanelPage>
    </FocusAfterNavigationProvider>
  );
}
