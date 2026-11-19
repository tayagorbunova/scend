"use client";

import type { Folder, FolderSummary, Stamp, StampList } from "@scend/contracts";
import { useSelectedLayoutSegments } from "next/navigation";
import { COLLECTION_ROUTE, DRAFTS_ROUTE, FOLDERS_ROUTE, NEW_FOLDER_ROUTE } from "@/lib/routes";
import { EDIT_FOLDER_SEGMENT, getFolderHref } from "../../helpers/get-folder-href";
import { toPastel } from "../../helpers/to-pastel";
import { FolderEnvelope, MakingEnvelope } from "../folder-envelope/folder-envelope";
import { NewFolderLink } from "../new-folder-link/new-folder-link";
import styles from "./shelf.module.css";

export const SHELF_ATTRIBUTE = "data-collection-shelf";

const DRAFTS_SEGMENT = DRAFTS_ROUTE.slice(COLLECTION_ROUTE.length + 1);
const FOLDERS_SEGMENT = FOLDERS_ROUTE.slice(COLLECTION_ROUTE.length + 1);
const NEW_FOLDER_SEGMENT = NEW_FOLDER_ROUTE.slice(FOLDERS_ROUTE.length + 1);

type ShelfMaking = {
  folderId: Folder["id"] | null;
  name: string;
  color: string;
  stamps: Stamp[];
  total: number;
};

type ShelfProps = {
  drafts: StampList;
  folders: FolderSummary[];
  making?: ShelfMaking;
};

type MakingItemProps = {
  making: ShelfMaking;
};

function MakingItem({ making }: MakingItemProps) {
  const isNew = making.folderId === null;
  let name = making.name.trim();

  if (!name) {
    name = isNew ? "New folder" : "Untitled";
  }

  return (
    <li className={styles.item}>
      <MakingEnvelope
        name={name}
        total={making.total}
        stamps={making.stamps}
        tint={toPastel(making.color)}
        isNew={isNew}
      />
    </li>
  );
}

export function Shelf({ drafts, folders, making }: ShelfProps) {
  const [section, openFolderId, folderPage] = useSelectedLayoutSegments();
  const isFolderOpen = section === FOLDERS_SEGMENT;
  const isMakingPage =
    isFolderOpen && (openFolderId === NEW_FOLDER_SEGMENT || folderPage === EDIT_FOLDER_SEGMENT);

  if (isMakingPage && !making) {
    return null;
  }

  let newFolderItem = (
    <li className={styles.item}>
      <NewFolderLink />
    </li>
  );

  if (making?.folderId === null) {
    newFolderItem = <MakingItem making={making} />;
  }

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
      {folders.map((folder) => {
        if (making?.folderId === folder.id) {
          return <MakingItem key={folder.id} making={making} />;
        }

        return (
          <li key={folder.id} className={styles.item}>
            <FolderEnvelope
              name={folder.name}
              total={folder.total}
              stamps={folder.previewStamps}
              href={getFolderHref(folder.id)}
              transitionName={`collection-folder-${folder.id}`}
              tint={toPastel(folder.color)}
              isOpen={isFolderOpen && openFolderId === folder.id}
            />
          </li>
        );
      })}
      {newFolderItem}
    </ul>
  );
}
