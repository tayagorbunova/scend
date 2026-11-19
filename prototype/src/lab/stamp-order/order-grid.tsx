import type { Folder, Stamp } from "@scend/contracts";
import { StampGrid } from "@/features/collection/stamp-grid";
import { useExploration } from "../use-exploration";
import type { Values } from "../types";
import { FlatGrid } from "./flat-grid";
import { LiftedGrid } from "./lifted-grid";
import { useSaveOrder } from "./use-save-order";

export type OrderGridProps = {
  stamps: Stamp[];
  values: Values;
  onOrder: (ordered: Stamp[], previous: Stamp[]) => void;
};

// The collection's or an open folder's stamps, in the order the person drags them into.
export function OrderGrid({ stamps, folderId }: { stamps: Stamp[]; folderId: Folder["id"] | null }) {
  const { current, values, key } = useExploration("stamp-order");
  const saveOrder = useSaveOrder(folderId);
  const Grid = current === "flat" ? FlatGrid : current === "lifted" ? LiftedGrid : null;

  if (!Grid) {
    return <StampGrid stamps={stamps} />;
  }

  return <Grid key={key} stamps={stamps} values={values} onOrder={(ordered, previous) => void saveOrder(ordered, previous)} />;
}
