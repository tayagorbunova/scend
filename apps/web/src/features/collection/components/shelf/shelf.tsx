"use client";

import type { FolderSummary, StampList } from "@scend/contracts";
import { useSelectedLayoutSegments } from "next/navigation";
import { COLLECTION_ROUTE, DRAFTS_ROUTE, FOLDERS_ROUTE } from "@/lib/routes";
import { getFolderHref } from "../../helpers/get-folder-href";
import { toPastel } from "../../helpers/to-pastel";
import { FolderEnvelope } from "../folder-envelope/folder-envelope";
import { NewFolderLink } from "../new-folder-link/new-folder-link";
import styles from "./shelf.module.css";

export const SHELF_ATTRIBUTE = "data-collection-shelf";

const DRAFTS_SEGMENT = DRAFTS_ROUTE.slice(COLLECTION_ROUTE.length + 1);
const FOLDERS_SEGMENT = FOLDERS_ROUTE.slice(COLLECTION_ROUTE.length + 1);

type ShelfProps = {
  drafts: StampList;
  folders: FolderSummary[];
};

export function Shelf({ drafts, folders }: ShelfProps) {
  const [section, openFolderId] = useSelectedLayoutSegments();

  return (
    <ul className={styles.shelf} aria-label="Folders" {...{ [SHELF_ATTRIBUTE]: true }}>
      {drafts.total > 0 && (
        <li className={styles.item}>
          <FolderEnvelope
            name="Drafts"
            total={drafts.total}
            stamps={drafts.items}
            href={DRAFTS_ROUTE}
            transitionName="collection-drafts-envelope"
            isOpen={section === DRAFTS_SEGMENT}
          />
        </li>
      )}
      {folders.map((folder) => (
        <li key={folder.id} className={styles.item}>
          <FolderEnvelope
            name={folder.name}
            total={folder.total}
            stamps={folder.latestStamps}
            href={getFolderHref(folder.id)}
            transitionName={`collection-folder-${folder.id}`}
            tint={toPastel(folder.color)}
            isOpen={section === FOLDERS_SEGMENT && openFolderId === folder.id}
          />
        </li>
      ))}
      <li className={styles.item}>
        <NewFolderLink />
      </li>
    </ul>
  );
}
