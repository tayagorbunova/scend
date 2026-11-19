import type { Folder, Stamp } from "@scend/contracts";
import { useExploration } from "../use-exploration";
import type { Values } from "../types";
import { LiftedGrid } from "./lifted-grid";
import { useSaveOrder } from "./use-save-order";

export type OrderGridProps = {
  stamps: Stamp[];
  values: Values;
  onOrder: (ordered: Stamp[], previous: Stamp[]) => void;
};

// The collection's or an open folder's stamps, in the order the person drags them into.
export function OrderGrid({ stamps, folderId }: { stamps: Stamp[]; folderId: Folder["id"] | null }) {
  const { values, key } = useExploration("stamp-order");
  const saveOrder = useSaveOrder(folderId);

  return <LiftedGrid key={key} stamps={stamps} values={values} onOrder={(ordered, previous) => void saveOrder(ordered, previous)} />;
}
