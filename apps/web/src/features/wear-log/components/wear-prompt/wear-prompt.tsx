"use client";

import { usePanel, usePanelHref } from "@/lib/panel/use-panel";
import { IconButtonLink } from "@/ui/icon-button-link";
import { PlusIcon } from "@/ui/icons";
import styles from "./wear-prompt.module.css";

export function WearPrompt() {
  const panel = usePanel();
  const panelHref = usePanelHref();

  return (
    <div className={styles.prompt}>
      <h2 className={styles.question}>What are you wearing today?</h2>
      {!panel && (
        <IconButtonLink
          href={panelHref({ kind: "wear", wear: { kind: "new" } })}
          label="Log what you're wearing"
          variant="brand"
        >
          <PlusIcon />
        </IconButtonLink>
      )}
    </div>
  );
}
