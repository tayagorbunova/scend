"use client";

import type { Stamp } from "@scend/contracts";
import { startTransition, useOptimistic, type ReactNode } from "react";
import { useCanLeave } from "@/lib/leave-guard/leave-guard";
import { useNavigate } from "@/lib/navigation/use-navigate";
import type { FragranceView } from "@/lib/panel/panel";
import { usePanelHref } from "@/lib/panel/use-panel";
import { IndexTabs, type IndexTabOption } from "@/ui/index-tabs";
import styles from "./fragrance-card-tabs.module.css";

const TABS: IndexTabOption<FragranceView>[] = [
  { id: "diary", label: "Diary" },
  { id: "log", label: "Log" },
];

type FragranceCardTabsProps = {
  fragranceId: Stamp["id"];
  view: FragranceView;
  children: (view: FragranceView) => ReactNode;
};

export function FragranceCardTabs({ fragranceId, view, children }: FragranceCardTabsProps) {
  const navigate = useNavigate();
  const panelHref = usePanelHref();
  const canLeave = useCanLeave();
  const [selected, setSelected] = useOptimistic(view);

  function select(tab: FragranceView) {
    const href = panelHref({ kind: "fragrance", id: fragranceId, view: tab });

    if (!canLeave(href)) {
      return;
    }

    startTransition(() => {
      setSelected(tab);
      navigate(href, { history: "replace" });
    });
  }

  return (
    <div className={styles.tabs}>
      <IndexTabs label="Fragrance sections" options={TABS} selectedId={selected} onSelect={select}>
        {children}
      </IndexTabs>
    </div>
  );
}
