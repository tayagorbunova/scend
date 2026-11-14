import { ViewTransition, type PropsWithChildren } from "react";
import styles from "./folder-transition.module.css";

export const FOLDER_TRANSITION = "folder";

export function FolderTransition({ children }: PropsWithChildren) {
  return (
    <ViewTransition
      update={{ [FOLDER_TRANSITION]: "collection-folder-grid", default: "none" }}
      default="none"
    >
      <div className={styles.content}>{children}</div>
    </ViewTransition>
  );
}
