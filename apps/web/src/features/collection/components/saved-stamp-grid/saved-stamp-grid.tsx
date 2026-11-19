import { getSavedStamps } from "../../helpers/get-saved-stamps";
import { OrderedStampGrid } from "../ordered-stamp-grid/ordered-stamp-grid";

export async function SavedStampGrid() {
  return <OrderedStampGrid stamps={await getSavedStamps()} order={{ kind: "collection" }} />;
}
