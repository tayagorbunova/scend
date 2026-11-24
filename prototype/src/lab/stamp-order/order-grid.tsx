import type { Folder, Stamp } from "@scend/contracts";
import { useMemo, useState } from "react";
import { Message } from "@/ui/message";
import { useExploration } from "../use-exploration";
import type { Values } from "../types";
import { LiftedGrid } from "./lifted-grid";
import { getOrderState, type Gesture } from "./order-states";
import { useSaveOrder } from "./use-save-order";

export type OrderGridProps = {
  stamps: Stamp[];
  values: Values;
  gesture: Gesture | null;
  onMoveStart: () => void;
  onOrder: (ordered: Stamp[], previous: Stamp[]) => Promise<boolean>;
};

// The collection's or an open folder's stamps, in the order the person drags them into.
export function OrderGrid({ stamps, folderId }: { stamps: Stamp[]; folderId: Folder["id"] | null }) {
  const { current, values, key } = useExploration("stamp-order");
  const state = getOrderState(current);
  const saveOrder = useSaveOrder(folderId, state.save);
  // The state's key the last failed save happened under, so switching states clears the notice.
  const [failedKey, setFailedKey] = useState(state.hasFailed ? key : null);
  const [previousKey, setPreviousKey] = useState(key);

  if (key !== previousKey) {
    setPreviousKey(key);
    setFailedKey(state.hasFailed ? key : null);
  }

  // Made-up stamps keep their identity between renders, or the grid would drop its order every time.
  const shownStamps = useMemo(() => state.makeStamps(stamps), [state, stamps]);

  async function handleOrder(ordered: Stamp[], previous: Stamp[]) {
    const isSaved = await saveOrder(ordered, previous);

    setFailedKey(isSaved ? null : key);

    return isSaved;
  }

  return (
    <div className="so-grid-area">
      {failedKey === key ? <Message kind="alert">Couldn’t save the new order, so the stamp went back. Try again.</Message> : null}
      <LiftedGrid
        key={key}
        stamps={shownStamps}
        values={values}
        gesture={state.gesture}
        onMoveStart={() => setFailedKey(null)}
        onOrder={handleOrder}
      />
    </div>
  );
}
