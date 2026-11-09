"use client";

import { usePathname } from "next/navigation";
import { useState, type MouseEvent } from "react";
import { getInternalHref, useGuardedLinkClicks } from "@/lib/leave-guard/leave-guard";
import { COLLECTION_ROUTE } from "@/lib/routes";
import { LogoLink } from "@/ui/logo-link";
import { PageNav } from "@/ui/page-nav";
import { getPageAt } from "./get-page-at";
import { PAGES, type PageId } from "./pages";
import styles from "./site-header.module.css";

type Selection = {
  pageId: PageId;
  fromPathname: string;
};

function useCurrentPage() {
  const pathname = usePathname();
  const guardLinkClicks = useGuardedLinkClicks();
  const [selection, setSelection] = useState<Selection | null>(null);

  if (selection && selection.fromPathname !== pathname) {
    setSelection(null);
  }

  const currentId = selection?.fromPathname === pathname ? selection.pageId : getPageAt(pathname);

  function handleClickCapture(event: MouseEvent<HTMLElement>) {
    guardLinkClicks(event);

    const href = getInternalHref(event);

    if (href && !event.isPropagationStopped()) {
      setSelection({ pageId: getPageAt(href), fromPathname: pathname });
    }
  }

  return { currentId, handleClickCapture };
}

export function SiteHeader() {
  const { currentId, handleClickCapture } = useCurrentPage();

  return (
    <header className={styles.siteHeader} onClickCapture={handleClickCapture}>
      <LogoLink href={COLLECTION_ROUTE} />
      <div className={styles.nav}>
        <PageNav label="Pages" pages={PAGES} currentId={currentId} />
      </div>
    </header>
  );
}
