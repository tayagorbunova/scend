import { useServerData } from "@/fake-server/use-server-data";
import { getDrafts } from "../../helpers/get-drafts";
import { FolderHeader } from "../folder-header/folder-header";
import { SavedStampGrid } from "../saved-stamp-grid/saved-stamp-grid";
import { StampGrid } from "../stamp-grid/stamp-grid";

export function DraftStampGrid() {
  const { items, total } = useServerData(["drafts"], getDrafts);

  if (items.length === 0) {
    return <SavedStampGrid />;
  }

  return (
    <>
      <FolderHeader title="Drafts" total={total} />
      <StampGrid stamps={items} />
    </>
  );
}
