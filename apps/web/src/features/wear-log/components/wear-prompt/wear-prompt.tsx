"use client";

import { usePanelMode } from "@/lib/panel/use-panel-mode";
import { HISTORY_ROUTE } from "@/lib/routes";
import { IconButtonLink } from "@/ui/icon-button-link";
import { PlusIcon } from "@/ui/icons";
import styles from "./wear-prompt.module.css";

export function WearPrompt() {
  const { mode } = usePanelMode();

  return (
    <div className={styles.prompt}>
      <h2 className={styles.question}>What are you wearing today?</h2>
      {mode === "page" && (
        <IconButtonLink
          href={`${HISTORY_ROUTE}/new`}
          label="Log what you're wearing"
          variant="brand"
        >
          <PlusIcon />
        </IconButtonLink>
      )}
    </div>
  );
}
