import { getDrafts } from "../../helpers/get-drafts";
import { StampGrid } from "../stamp-grid/stamp-grid";

export async function DraftStampGrid() {
  const { items } = await getDrafts();

  return <StampGrid stamps={items} />;
}
