"use client";

import type { Folder } from "@scend/contracts";
import { usePageHref } from "@/lib/panel/use-panel";
import { ButtonLink } from "@/ui/button-link";
import { getEditFolderHref } from "../../helpers/get-folder-href";
import { MAKING_TRANSITION } from "../folder-transition/folder-transition";
import styles from "./empty-folder.module.css";

type EmptyFolderProps = Pick<Folder, "id" | "name">;

export function EmptyFolder({ id, name }: EmptyFolderProps) {
  const pageHref = usePageHref();

  return (
    <div className={styles.empty}>
      <p>Nothing in {name} yet.</p>
      <ButtonLink
        variant="secondary"
        href={pageHref(getEditFolderHref(id))}
        transitionTypes={[MAKING_TRANSITION]}
      >
        Add stamps
      </ButtonLink>
    </div>
  );
}
