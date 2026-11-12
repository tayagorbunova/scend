import { ViewTransition, type PropsWithChildren } from "react";

export const FOLDER_TRANSITION = "folder";

export function FolderTransition({ children }: PropsWithChildren) {
  return (
    <ViewTransition
      update={{ [FOLDER_TRANSITION]: "collection-folder-grid", default: "none" }}
      default="none"
    >
      {children}
    </ViewTransition>
  );
}
