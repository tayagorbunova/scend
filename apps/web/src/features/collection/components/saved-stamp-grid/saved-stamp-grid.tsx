import { getSavedStamps } from "../../helpers/get-saved-stamps";
import { StampGrid } from "../stamp-grid/stamp-grid";

export async function SavedStampGrid() {
  return <StampGrid stamps={await getSavedStamps()} />;
}
