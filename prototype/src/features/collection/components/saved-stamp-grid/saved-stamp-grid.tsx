import { useServerData } from "@/fake-server/use-server-data";
import { getSavedStamps } from "../../helpers/get-saved-stamps";
import { OrderedStampGrid } from "../ordered-stamp-grid/ordered-stamp-grid";

export function SavedStampGrid() {
  const stamps = useServerData(["saved-stamps"], getSavedStamps);

  return <OrderedStampGrid stamps={stamps} order={{ kind: "collection" }} />;
}
