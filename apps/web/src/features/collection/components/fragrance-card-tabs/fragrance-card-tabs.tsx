"use client";

import type { Stamp } from "@scend/contracts";
import { usePathname, useRouter } from "next/navigation";
import { startTransition, useOptimistic, type PropsWithChildren } from "react";
import { useCanLeave } from "@/lib/leave-guard/leave-guard";
import { fragranceLogPath, fragrancePath } from "@/lib/routes";
import { IndexTabs, type IndexTabOption } from "@/ui/index-tabs";
import styles from "./fragrance-card-tabs.module.css";

type TabId = "diary" | "log";

const TABS: IndexTabOption<TabId>[] = [
  { id: "diary", label: "Diary" },
  { id: "log", label: "Log" },
];

type FragranceCardTabsProps = PropsWithChildren<{
  fragranceId: Stamp["id"];
}>;

export function FragranceCardTabs({ fragranceId, children }: FragranceCardTabsProps) {
  const router = useRouter();
  const canLeave = useCanLeave();
  const tabAtAddress: TabId = usePathname() === fragranceLogPath(fragranceId) ? "log" : "diary";
  const [selected, setSelected] = useOptimistic(tabAtAddress);

  function select(tab: TabId) {
    const href = tab === "log" ? fragranceLogPath(fragranceId) : fragrancePath(fragranceId);

    if (!canLeave(href)) {
      return;
    }

    startTransition(() => {
      setSelected(tab);
      router.replace(href, { scroll: false });
    });
  }

  return (
    <div className={styles.tabs}>
      <IndexTabs label="Fragrance sections" options={TABS} selectedId={selected} onSelect={select}>
        {selected === tabAtAddress && children}
      </IndexTabs>
    </div>
  );
}
