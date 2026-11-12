import { getDrafts } from "../../helpers/get-drafts";
import { SavedStampGrid } from "../saved-stamp-grid/saved-stamp-grid";
import { StampGrid } from "../stamp-grid/stamp-grid";

export async function DraftStampGrid() {
  const { items } = await getDrafts();

  if (items.length === 0) {
    return <SavedStampGrid />;
  }

  return <StampGrid stamps={items} />;
}
