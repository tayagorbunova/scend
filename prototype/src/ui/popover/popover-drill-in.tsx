"use client";

import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { Button } from "react-aria-components";
import { ArrowLeftIcon } from "../icons";
import { PopoverTitle } from "./popover-trigger";
import styles from "./popover-drill-in.module.css";

type Page = { name: "main" | "detail"; reachedBy: "opening" | "switching" };

type DetailTrigger = {
  ref: RefObject<HTMLButtonElement | null>;
  open: () => void;
};

type PopoverDrillInProps = {
  defaultPage?: Page["name"];
  title: string;
  detailTitle: string;
  detail: ReactNode;
  children: (detailTrigger: DetailTrigger) => ReactNode;
};

export function PopoverDrillIn({ defaultPage = "main", title, detailTitle, detail, children }: PopoverDrillInProps) {
  const [page, setPage] = useState<Page>({ name: defaultPage, reachedBy: "opening" });
  const detailTriggerRef = useRef<HTMLButtonElement>(null);
  const backRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (page.reachedBy === "switching") {
      (page.name === "detail" ? backRef : detailTriggerRef).current?.focus();
    }
  }, [page]);

  function showPage(name: Page["name"]) {
    setPage({ name, reachedBy: "switching" });
  }

  return (
    <>
      <PopoverTitle>
        {page.name === "main" ? (
          title
        ) : (
          <>
            <Button ref={backRef} className={styles.crumb} onPress={() => showPage("main")}>
              <span className={styles.arrow}>
                <ArrowLeftIcon />
              </span>
              {title}
            </Button>
            <span className={styles.separator} aria-hidden="true">
              /
            </span>
            {detailTitle}
          </>
        )}
      </PopoverTitle>
      <div className={styles.pages} data-switched={page.reachedBy === "switching" ? "" : undefined}>
        <div className={`${styles.page} ${styles.main}`} data-hidden={page.name === "main" ? undefined : ""}>
          {children({ ref: detailTriggerRef, open: () => showPage("detail") })}
        </div>
        {detail && (
          <div className={`${styles.page} ${styles.detail}`} data-hidden={page.name === "detail" ? undefined : ""}>
            {detail}
          </div>
        )}
      </div>
    </>
  );
}
