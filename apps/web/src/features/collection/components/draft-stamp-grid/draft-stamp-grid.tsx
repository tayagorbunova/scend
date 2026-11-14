import { getDrafts } from "../../helpers/get-drafts";
import { FolderHeader } from "../folder-header/folder-header";
import { SavedStampGrid } from "../saved-stamp-grid/saved-stamp-grid";
import { StampGrid } from "../stamp-grid/stamp-grid";

export async function DraftStampGrid() {
  const { items, total } = await getDrafts();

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
