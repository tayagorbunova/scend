import type { Stamp } from "@scend/contracts";
import { useRouter } from "next/navigation";
import { useRef, useState, type CSSProperties } from "react";
import { GridList, GridListItem, useDragAndDrop, type DropTarget } from "react-aria-components";
import { getTiltDirection } from "@/features/collection/get-tilt-direction";
import { StampThumbnail } from "@/features/collection/stamp-thumbnail";
import { useNearViewportMarker } from "@/features/collection/use-near-viewport-marker";
import gridStyles from "@/features/collection/stamp-grid.module.css";
import tiltStyles from "@/features/collection/stamp-tilt.module.css";
import { FRAGRANCE_ROUTE } from "@/lib/routes";
import { moveStamp } from "./use-save-order";
import { STAMP_ID_ATTRIBUTE, useSlide } from "./use-slide";
import type { OrderGridProps } from "./order-grid";
import "./stamp-order.css";

// A dropped order stays on screen until the saved order arrives, so the grid never flicks back for a moment.
type Dragging = { id: Stamp["id"]; order: Stamp[]; isDropped: boolean };

// React Aria's drag: the browser draws a still picture of the stamp under the pointer, and the grid reorders under it.
export function FlatGrid({ stamps, values, onOrder }: OrderGridProps) {
  const router = useRouter();
  const markNearViewport = useNearViewportMarker();
  const listRef = useRef<HTMLDivElement>(null);
  const [dragging, setDraggingState] = useState<Dragging | null>(null);
  // React Aria can keep the callbacks from the drag's start, so they read the drag from here.
  const draggingRef = useRef<Dragging | null>(null);
  const [previousStamps, setPreviousStamps] = useState(stamps);
  const shown = dragging?.order ?? stamps;
  const capture = useSlide(listRef, Number(values.slide));

  function setDragging(next: Dragging | null) {
    draggingRef.current = next;
    setDraggingState(next);
  }

  if (stamps !== previousStamps) {
    setPreviousStamps(stamps);

    if (dragging?.isDropped) {
      setDragging(null);
    }
  }

  function showAt(target: DropTarget) {
    const dragging = draggingRef.current;

    if (!dragging || target.type !== "item" || target.key === dragging.id) {
      return;
    }

    const rest = dragging.order.filter((stamp) => stamp.id !== dragging.id);
    const targetIndex = rest.findIndex((stamp) => stamp.id === target.key);
    const index = target.dropPosition === "after" ? targetIndex + 1 : targetIndex;

    capture();
    setDragging({ ...dragging, order: moveStamp(dragging.order, dragging.id, index) });
  }

  const { dragAndDropHooks } = useDragAndDrop<Stamp>({
    getItems: (keys) => [...keys].map((key) => ({ "text/plain": String(key) })),
    onDragStart: (event) => setDragging({ id: String([...event.keys][0]), order: stamps, isDropped: false }),
    onDropEnter: (event) => showAt(event.target),
    onReorder: () => {
      if (draggingRef.current) {
        onOrder(draggingRef.current.order, stamps);
      }
    },
    onDragEnd: (event) => {
      if (event.dropOperation !== "cancel" && draggingRef.current) {
        setDragging({ ...draggingRef.current, isDropped: true });
        return;
      }

      capture();
      setDragging(null);
    },
    renderDropIndicator: () => <></>,
    renderDragPreview: (items) => {
      const stamp = stamps.find((candidate) => candidate.id === items[0]?.["text/plain"]);
      const tilt = Number(values.tilt) * (stamp && getTiltDirection(stamp.id) === "left" ? -1 : 1);

      return (
        <div className="so-preview" style={{ rotate: `${tilt}deg` }}>
          {stamp ? <StampThumbnail stamp={stamp} /> : null}
        </div>
      );
    },
  });

  return (
    <div
      className="so-root"
      data-dragging={dragging !== null && !dragging.isDropped}
      style={{ "--so-gap-opacity": values.gap } as CSSProperties}
    >
      <GridList
        ref={listRef}
        aria-label="Your stamps"
        layout="grid"
        className={gridStyles.grid}
        items={shown}
        dragAndDropHooks={dragAndDropHooks}
        onAction={(key) => router.push(`${FRAGRANCE_ROUTE}/${key}`)}
      >
        {(stamp) => (
          <GridListItem
            ref={markNearViewport}
            id={stamp.id}
            textValue={stamp.fragrance.name}
            className={`${gridStyles.item} ${gridStyles.link} ${tiltStyles.tilt} so-item`}
            style={{ "--collection-stamp-name": `collection-stamp-${stamp.id}` } as CSSProperties}
            data-tilt={getTiltDirection(stamp.id)}
            {...{ [STAMP_ID_ATTRIBUTE]: stamp.id }}
          >
            <StampThumbnail stamp={stamp} />
          </GridListItem>
        )}
      </GridList>
    </div>
  );
}
